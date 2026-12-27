// Чиста логіка без DOM, мережі та сховища. Перевіряється в tests/tests.html.
(function () {
  'use strict';

  const INTERVALS = [1, 2, 4, 8, 16];
  const LEARNED_BOX = 5;
  const DEFAULTS = { newPerDay: 5, wordsPerDay: 10, theme: 'system', wordLevels: ['B1', 'B2'], wordTopic: 'all' };
  const PREPS = ['an', 'auf', 'aus', 'bei', 'für', 'gegen', 'in', 'mit', 'nach', 'über', 'um', 'unter', 'von', 'vor', 'zu'];
  const ONLY_DAT = ['aus', 'bei', 'mit', 'nach', 'von', 'zu'];
  const ONLY_AKK = ['für', 'gegen', 'um', 'durch', 'ohne'];
  const CASES = { Akk: 'Akkusativ', Dat: 'Dativ' };
  const GENDERS = { m: 'чоловічий рід', f: 'жіночий рід', n: 'середній рід', pl: 'множина' };
  const CONTRACTIONS = {
    am: 'an dem', ans: 'an das', aufs: 'auf das', beim: 'bei dem', 'fürs': 'für das', im: 'in dem', ins: 'in das',
    'übers': 'über das', ums: 'um das', unterm: 'unter dem', vom: 'von dem', vorm: 'vor dem', zum: 'zu dem', zur: 'zu der'
  };

  // ---------- дати ----------
  const pad = n => String(n).padStart(2, '0');
  const dayStr = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  function addDays(day, n) {
    const [y, m, d] = day.split('-').map(Number);
    return dayStr(new Date(y, m - 1, d + n));
  }

  // ---------- Лейтнер ----------
  // Коробка росте, лише коли слово нове або настав його день; помилка завжди повертає в коробку 1.
  function answer(prev, ok, today, inMistakes) {
    const r = prev ? Object.assign({}, prev)
      : { box: 1, due: today, started: today, right: 0, wrong: 0, missed: false };
    const scheduled = !prev || r.due <= today;
    if (ok) {
      r.right++;
      if (scheduled) {
        r.box = Math.min(LEARNED_BOX, r.box + 1);
        r.due = addDays(today, INTERVALS[r.box - 1]);
      }
      if (scheduled || inMistakes) r.missed = false;
    } else {
      r.wrong++;
      r.box = 1;
      r.due = addDays(today, INTERVALS[0]);
      r.missed = true;
    }
    r.last = today;
    r.u = new Date().toISOString();
    return r;
  }

  const byDue = progress => (a, b) => {
    const x = progress[a.id], y = progress[b.id];
    return x.due < y.due ? -1 : x.due > y.due ? 1 : x.box - y.box;
  };
  const dueItems = (items, progress, today) =>
    items.filter(i => progress[i.id] && progress[i.id].due <= today).sort(byDue(progress));

  function verbPlan(items, progress, today, newPerDay) {
    const startedToday = items.filter(i => progress[i.id] && progress[i.id].started === today).length;
    return {
      due: dueItems(items, progress, today),
      fresh: items.filter(i => !progress[i.id]).slice(0, Math.max(0, newPerDay - startedToday))
    };
  }

  function filterWords(words, levels, topic) {
    return words.filter(w => (!w.level || levels.includes(w.level)) &&
      (topic === 'all' || (topic === 'mine' ? w.custom : w.topic === topic)));
  }

  // Денна норма рахується за всіма словами, а добір іде лише з вибраних рівнів і теми.
  function wordPlan(all, chosen, progress, today, perDay) {
    const done = all.filter(i => progress[i.id] && progress[i.id].last === today).length;
    let left = Math.max(0, perDay - done);
    const due = dueItems(chosen, progress, today).slice(0, left);
    left -= due.length;
    return { due, fresh: chosen.filter(i => !progress[i.id]).slice(0, left) };
  }

  function stats(items, progress) {
    const boxes = [0, 0, 0, 0, 0];
    items.forEach(i => { if (progress[i.id]) boxes[progress[i.id].box - 1]++; });
    const hardest = items.filter(i => progress[i.id] && progress[i.id].wrong > 0)
      .sort((a, b) => progress[b.id].wrong - progress[a.id].wrong || progress[a.id].box - progress[b.id].box).slice(0, 5);
    return { boxes, learned: boxes[LEARNED_BOX - 1], total: items.length, hardest };
  }

  // ---------- перевірка відповіді ----------
  function normalize(s) {
    return String(s || '').normalize('NFC').toLowerCase().replace(/[.,!?;:]/g, ' ').trim().split(/\s+/)
      .map(w => ({ fuer: 'für', ueber: 'über', fuers: 'fürs' }[w] || w)).join(' ');
  }
  const expand = s => normalize(s).split(' ').map(w => CONTRACTIONS[w] || w).join(' ');
  const isContraction = s => normalize(s) in CONTRACTIONS;
  const checkGap = (verb, input) => [verb.answer].concat(verb.also || []).some(a => expand(a) === expand(input));

  // Форма артикля в потрібному відмінку: der/ein/mein + рід + Akk/Dat.
  function articleForm(article, gender, kase) {
    const a = article.toLowerCase();
    if (['der', 'die', 'das'].includes(a)) {
      return { Akk: { m: 'den', f: 'die', n: 'das', pl: 'die' }, Dat: { m: 'dem', f: 'der', n: 'dem', pl: 'den' } }[kase][gender];
    }
    const stem = /^(eure|euer)$/.test(a) ? 'eur' : a.replace(/e$/, '');
    const end = { Akk: { m: 'en', f: 'e', n: '', pl: 'e' }, Dat: { m: 'em', f: 'er', n: 'em', pl: 'en' } }[kase][gender];
    return stem === 'eur' && !end ? 'euer' : stem + end;
  }

  // ---------- пояснення ----------
  function explainCase(v) {
    const full = CASES[v.case];
    if (ONLY_DAT.includes(v.prep) || ONLY_AKK.includes(v.prep)) return `Після ${v.prep} завжди ${full}.`;
    return `Після ${v.prep} буває і Akkusativ, і Dativ, але ${v.verb} ${v.prep} вимагає ${full}.`;
  }
  function explainGap(v, input) {
    const parts = [];
    const given = expand(input).split(' ')[0];
    if (input && given) {
      if (given !== v.prep) parts.push(`Потрібен прийменник ${v.prep}.`);
      else parts.push('Прийменник правильний, помилка у формі артикля.');
    }
    parts.push(explainCase(v));
    if (v.hint && v.gender) {
      const art = v.hint.split(' ')[0];
      const form = articleForm(art, v.gender, v.case);
      parts.push(`${v.hint}: ${GENDERS[v.gender]}, у ${CASES[v.case]} ${form === art ? `лишається ${form}` : `${art} змінюється на ${form}`}.`);
    }
    return parts.join(' ');
  }

  // ---------- озвучення ----------
  const plain = de => String(de).replace(/[\[\]]/g, '');
  // Ім'я MP3 – FNV-1a від тексту. Так само рахує tools/audio.py.
  function audioName(text) {
    let h = 0x811c9dc5;
    new TextEncoder().encode(text).forEach(b => { h = Math.imul(h ^ b, 0x01000193) >>> 0; });
    return h.toString(16).padStart(8, '0');
  }
  // Речення, у яких можна сховати прийменник з артиклем: вправа з пропуском і приклади з однією парою дужок.
  function sentences(v) {
    const list = v.gap ? [{ a: v.gap.split('___')[0], b: v.gap.split('___')[1], answer: v.answer, uk: v.gapUk, gap: true }] : [];
    (v.examples || []).forEach(e => {
      const m = /^([^\[\]]*)\[([^\[\]]+)\]([^\[\]]*)$/.exec(e.de);
      if (m) list.push({ a: m[1], b: m[3], answer: m[2], uk: e.uk });
    });
    return list.map(s => Object.assign(s, { text: s.a + s.answer + s.b }));
  }

  // ---------- варіанти відповідей ----------
  function shuffle(list, rnd = Math.random) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function prepOptions(v, all, rnd) {
    const twins = all.filter(x => x.verb === v.verb && x.prep !== v.prep).map(x => x.prep);
    const banned = [v.prep].concat(v.alt || []);
    const pool = [...new Set(twins.concat(shuffle(PREPS, rnd)))].filter(p => !banned.includes(p));
    return shuffle([v.prep].concat(pool.slice(0, 3)), rnd);
  }
  function partOfSpeech(word) {
    if (/^(der|die|das)\s/i.test(word)) return 'noun';
    if (/^sich\s/i.test(word) || (/(en|ern|eln|tun)$/.test(word) && word !== 'inzwischen')) return 'verb';
    return 'other';
  }
  // field: 'translation' (з німецької) або 'word' (німецькою)
  function wordOptions(w, all, field, rnd) {
    const pos = partOfSpeech(w.word), same = s => String(s).trim().toLowerCase();
    const seen = new Set([same(w[field])]);
    const others = shuffle(all.filter(x => x.id !== w.id && same(x.word) !== same(w.word) && same(x.translation) !== same(w.translation)), rnd);
    const score = x => (partOfSpeech(x.word) === pos ? 0 : 2) + (x.topic === w.topic ? 0 : 1);
    const picked = [];
    others.sort((a, b) => score(a) - score(b)).forEach(x => {
      if (picked.length < 3 && !seen.has(same(x[field]))) { seen.add(same(x[field])); picked.push(x[field]); }
    });
    return shuffle([w[field]].concat(picked), rnd);
  }

  // ---------- власні записи ----------
  const text = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const pairOf = e => ({ de: text(e && e.de, 300), uk: text(e && e.uk, 300) });

  function cleanVerb(d) {
    d = d || {};
    const v = {
      verb: text(d.verb, 80), prep: normalize(text(d.prep, 20)), case: d.case, translation: text(d.translation),
      level: d.level === 'B2' ? 'B2' : 'B1',
      examples: (Array.isArray(d.examples) ? d.examples : []).slice(0, 2).map(pairOf).filter(e => e.de),
      gap: text(d.gap, 300), gapUk: text(d.gapUk, 300), answer: text(d.answer, 60)
    };
    let error = '';
    if (!v.verb) error = 'Впишіть дієслово.';
    else if (!v.prep) error = 'Впишіть прийменник.';
    else if (!/^\p{L}+$/u.test(v.prep)) error = 'Прийменник – це одне слово, наприклад auf.';
    else if (!CASES[v.case]) error = 'Виберіть відмінок.';
    else if (!v.translation) error = 'Впишіть переклад.';
    else if (v.gap && v.gap.split('___').length !== 2) error = 'Позначте пропуск у реченні трьома підкресленнями: ___';
    else if (v.gap && !v.answer) error = 'Впишіть правильну відповідь для речення з пропуском.';
    else if (v.answer && !v.gap) error = 'Додайте речення з пропуском або зітріть відповідь.';
    else if (v.answer && expand(v.answer).split(' ')[0] !== v.prep) error = `Відповідь має починатися з прийменника ${v.prep}.`;
    return { value: v, error };
  }
  function cleanWord(d, topics) {
    d = d || {};
    const w = {
      word: text(d.word, 80).replace(/\s+/g, ' ').replace(/^(der|die|das)(?=\s)/i, m => m.toLowerCase()),
      plural: text(d.plural, 80), translation: text(d.translation),
      level: ['B1', 'B2'].includes(d.level) ? d.level : '',
      topic: topics && Object.prototype.hasOwnProperty.call(topics, d.topic) ? d.topic : '', example: pairOf(d.example)
    };
    let error = '';
    if (!w.word) error = 'Впишіть слово німецькою.';
    else if (!w.translation) error = 'Впишіть переклад.';
    else if (/^\p{Lu}/u.test(w.word)) error = 'Іменник потрібен з артиклем: der, die або das.';
    return { value: w, error };
  }
  const wordKey = w => w.trim().toLowerCase().replace(/\s+/g, ' ');

  function parseWordList(raw, existing) {
    const known = new Set(existing.map(w => wordKey(w.word)));
    return String(raw).split(/\r?\n/).map(l => l.trim()).filter(Boolean).slice(0, 500).map(line => {
      const p = line.split(/\s*[;\t]\s*|\s+[–—-]\s+/).map(s => s.trim());
      const { value, error } = cleanWord({ word: p[0], translation: p[1], level: (p[2] || '').toUpperCase() });
      let err = error;
      if (!err && p[2] && !value.level) err = 'Рівень може бути B1 або B2.';
      if (!err && p.length > 3 && p[3]) err = 'Забагато полів у рядку.';
      if (!err && known.has(wordKey(value.word))) err = 'Таке слово вже є.';
      if (!err) known.add(wordKey(value.word));
      return { line, value, error: err };
    });
  }

  // ---------- синхронізація та резервна копія ----------
  const stamp = u => Date.parse(u) || 0;
  const isNewer = (a, b) => !b || stamp(a.u) > stamp(b.u);

  function cleanProgress(p) {
    const day = /^\d{4}-\d\d-\d\d$/, count = n => Math.max(0, Math.min(1e6, Math.floor(Number(n)) || 0));
    if (!p || !(p.box >= 1 && p.box <= 5) || !day.test(p.due) || !day.test(p.started)) return null;
    return {
      box: Math.floor(p.box), due: p.due, started: p.started, last: day.test(p.last) ? p.last : p.started,
      right: count(p.right), wrong: count(p.wrong), missed: !!p.missed
    };
  }
  function cleanSettings(s) {
    s = s || {};
    const num = (v, d) => (Number.isFinite(Number(v)) && v !== '' && v != null ? Math.max(0, Math.min(100, Math.round(Number(v)))) : d);
    const levels = (Array.isArray(s.wordLevels) ? s.wordLevels : []).filter(l => ['B1', 'B2'].includes(l));
    return {
      newPerDay: num(s.newPerDay, DEFAULTS.newPerDay), wordsPerDay: num(s.wordsPerDay, DEFAULTS.wordsPerDay),
      theme: ['system', 'light', 'dark'].includes(s.theme) ? s.theme : 'system',
      wordLevels: levels.length ? levels : DEFAULTS.wordLevels.slice(), wordTopic: text(s.wordTopic, 40) || 'all'
    };
  }
  function cleanCustom(kind, data, topics) {
    const r = kind === 'verb' ? cleanVerb(data) : kind === 'word' ? cleanWord(data, topics) : { error: 'x' };
    return r.error ? null : r.value;
  }

  // Публічний ключ чи секретний? Секретний не можна пускати в браузер.
  function keyProblem(key) {
    if (/^sb_secret_/.test(key)) return 'secret';
    if (/^eyJ/.test(key)) {
      try {
        const body = JSON.parse(atob(key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
        return body.role === 'anon' ? '' : 'secret';
      } catch (e) { return 'bad'; }
    }
    return /^sb_publishable_/.test(key) ? '' : 'bad';
  }

  // Supabase знає лише пошту, тому логін стає умовною адресою. Домен не змінювати: акаунти перестануть відкриватися.
  const LOGIN_DOMAIN = '@supersam22.github.io';
  function loginToEmail(login, isNew) {
    const s = String(login || '').trim().toLowerCase();
    if (!isNew && s.includes('@')) return { email: s };   // акаунт, створений раніше поштою
    if (!/^[a-z0-9]([a-z0-9]|[._-](?=[a-z0-9])){2,29}$/.test(s)) return { error: 'Логін: від 3 до 30 латинських літер або цифр. Усередині можна . _ -' };
    return { email: s + LOGIN_DOMAIN };
  }
  const loginName = email => { const s = String(email || ''); return s.endsWith(LOGIN_DOMAIN) ? s.slice(0, -LOGIN_DOMAIN.length) : s; };

  window.Core = {
    INTERVALS, LEARNED_BOX, DEFAULTS, PREPS, CASES, CONTRACTIONS, dayStr, addDays, answer, verbPlan, wordPlan, filterWords, stats,
    normalize, expand, isContraction, checkGap, articleForm, explainCase, explainGap, plain, audioName, sentences, shuffle, prepOptions, wordOptions,
    partOfSpeech, cleanVerb, cleanWord, cleanCustom, cleanProgress, cleanSettings, parseWordList, isNewer, keyProblem, loginToEmail, loginName
  };
})();
