// Озвучення: готові MP3 з audio/, для власних слів – німецький голос пристрою, якщо він є.
(function () {
  'use strict';
  const names = new Set(window.AUDIO ? window.AUDIO.names : []);
  const CACHE = 'deutsch-audio';   // той самий кеш використовує sw.js
  const file = text => { const n = window.Core.audioName(text); return names.has(n) ? `audio/${n}.mp3` : ''; };
  const synth = window.speechSynthesis;
  const deVoice = () => (synth ? synth.getVoices().find(v => /^de([-_]|$)/i.test(v.lang)) : null);
  if (synth) synth.getVoices();   // список голосів завантажується із запізненням
  const player = new Audio();     // один на все: iOS дозволяє звук елементу, який уже грав після дотику

  function stop() { player.pause(); if (synth) synth.cancel(); }
  function play(text, slow) {
    stop();
    const src = file(text), rate = slow ? 0.75 : 1;
    if (!src) {
      const voice = deVoice();
      if (!voice) return;
      const u = new SpeechSynthesisUtterance(text);
      u.voice = voice; u.lang = voice.lang; u.rate = rate;
      u.onerror = e => { if (!/interrupted|canceled|not-allowed/.test(e.error)) Sound.onError(); };
      synth.speak(u);
      return;
    }
    player.src = src; player.defaultPlaybackRate = player.playbackRate = rate;
    // NotAllowedError: браузер чекає дотику. AbortError: увімкнули наступний звук.
    player.play().catch(e => { if (e.name !== 'NotAllowedError' && e.name !== 'AbortError') Sound.onError(); });
  }

  // Збереження всього озвучення для роботи без інтернету (лише на сайті, не з диска).
  const canSave = () => 'caches' in window && /^https?:$/.test(location.protocol) && names.size > 0;
  async function missing() {
    const have = new Set((await (await caches.open(CACHE)).keys()).map(r => r.url.split('/').pop()));
    return [...names].map(n => n + '.mp3').filter(f => !have.has(f));
  }
  async function save(onProgress) {
    const cache = await caches.open(CACHE), list = await missing(), all = names.size;
    for (let i = 0; i < list.length; i += 20) {
      await cache.addAll(list.slice(i, i + 20).map(f => 'audio/' + f));
      onProgress(Math.round(100 * (all - list.length + Math.min(i + 20, list.length)) / all));
    }
  }

  const Sound = window.Sound = { can: text => !!text && !!(file(text) || deVoice()), play, stop, canSave, missing, save, onError() {} };
})();
