// Локальна копія даних одного користувача в localStorage.
// Кожна зміна позначається в dirty, доки не потрапить у Supabase.
(function () {
  'use strict';
  const C = window.Core;
  let key = null, state = null, onError = () => {};

  const empty = () => ({
    v: 1, progress: {}, custom: {}, settings: Object.assign({}, C.DEFAULTS, { u: '' }),
    dirty: { progress: {}, custom: {}, settings: false }
  });

  function read() {
    try {
      const s = JSON.parse(localStorage.getItem(key));
      if (s && s.v === 1) return s;
    } catch (e) { console.error('Локальну копію не прочитано', e); }
    return null;
  }

  // Перед зміною перечитуємо сховище: інша вкладка могла щось записати.
  function mutate(fn) {
    state = read() || state;
    fn(state);
    try { localStorage.setItem(key, JSON.stringify(state)); } catch (e) { console.error(e); onError(); }
    return state;
  }
  const now = () => new Date().toISOString();

  const Store = {
    open(userId) { key = 'dmp:data:' + userId; state = read() || empty(); },
    close(erase) { if (erase && key) localStorage.removeItem(key); key = null; state = null; },
    get state() { return state; },
    set onError(fn) { onError = fn; },
    owns: k => k === key,
    reload() { state = read() || state; },
    mutate,

    setProgress(id, p) { mutate(s => { s.progress[id] = p; s.dirty.progress[id] = 1; }); },
    setSettings(patch) { mutate(s => { s.settings = Object.assign({}, s.settings, patch, { u: now() }); s.dirty.settings = true; }); },
    saveCustom(entries) {
      mutate(s => entries.forEach(e => {
        s.custom[e.id] = { kind: e.kind, data: e.data, deleted: false, u: now() };
        s.dirty.custom[e.id] = 1;
      }));
    },
    deleteCustom(id) {
      mutate(s => { s.custom[id] = Object.assign({}, s.custom[id], { deleted: true, u: now() }); s.dirty.custom[id] = 1; });
    },
    hasDirty() {
      const d = state && state.dirty;
      return !!d && (d.settings || Object.keys(d.progress).length > 0 || Object.keys(d.custom).length > 0);
    },
    newId: () => 'c-' + Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join(''),

    exportData() {
      return { app: 'deutsch-mit-praepositionen', version: 1, exported: now(), progress: state.progress, custom: state.custom, settings: state.settings };
    },
    // Записи з файлу замінюють поточні з тим самим id, решта лишається.
    importData(raw, topics) {
      if (!raw || raw.app !== 'deutsch-mit-praepositionen' || raw.version !== 1) throw new Error('format');
      const okId = id => /^[a-z0-9-]{1,80}$/.test(id), t = now();
      const progress = {}, custom = {};
      let skipped = 0;
      Object.entries(raw.progress || {}).forEach(([id, p]) => {
        const c = okId(id) && C.cleanProgress(p);
        if (c) progress[id] = Object.assign(c, { u: t }); else skipped++;
      });
      Object.entries(raw.custom || {}).forEach(([id, e]) => {
        const d = okId(id) && e && C.cleanCustom(e.kind, e.data, topics);
        if (d) custom[id] = { kind: e.kind, data: d, deleted: !!e.deleted, u: t }; else skipped++;
      });
      mutate(s => {
        Object.assign(s.progress, progress); Object.assign(s.custom, custom);
        Object.keys(progress).forEach(id => { s.dirty.progress[id] = 1; });
        Object.keys(custom).forEach(id => { s.dirty.custom[id] = 1; });
        if (raw.settings) { s.settings = Object.assign(C.cleanSettings(raw.settings), { u: t }); s.dirty.settings = true; }
      });
      return { progress: Object.keys(progress).length, custom: Object.keys(custom).length, skipped };
    }
  };
  window.Store = Store;
})();
