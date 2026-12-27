// Вхід і синхронізація через Supabase. Уся мережа застосунку – тут.
(function () {
  'use strict';
  const C = window.Core, Store = window.Store;
  const AUTH_KEY = 'dmp:auth';
  let client = null, userId = null, timer = null, running = false, again = false;
  let hooks = { onUser() {}, onSignedOut() {}, onRecovery() {}, onStatus() {}, onData() {} };

  const MESSAGES = {
    invalid_credentials: 'Неправильна пошта або пароль.',
    email_not_confirmed: 'Пошту ще не підтверджено. Відкрийте посилання з листа.',
    user_already_exists: 'Акаунт із цією поштою вже є. Увійдіть.',
    email_exists: 'Акаунт із цією поштою вже є. Увійдіть.',
    weak_password: 'Пароль занадто простий. Візьміть довший.',
    same_password: 'Новий пароль має відрізнятися від старого.',
    email_address_invalid: 'Перевірте адресу пошти.',
    validation_failed: 'Перевірте адресу пошти.',
    email_address_not_authorized: 'Supabase не надсилає листів на цю адресу. Потрібно налаштувати SMTP, див. README.',
    signup_disabled: 'Реєстрацію закрито.',
    over_email_send_rate_limit: 'Забагато листів за короткий час. Спробуйте за годину.',
    over_request_rate_limit: 'Забагато спроб. Зачекайте кілька хвилин.',
    otp_expired: 'Посилання застаріло. Надішліть нове.'
  };
  const isNetwork = e => !navigator.onLine || /fetch|network|load failed/i.test((e && e.message) || '') || (e && e.name === 'AuthRetryableFetchError');
  function explain(e) {
    if (e && MESSAGES[e.code]) return MESSAGES[e.code];
    if (isNetwork(e)) return 'Немає зв’язку із сервером. Перевірте інтернет і спробуйте ще раз.';
    return 'Сталася помилка: ' + ((e && e.message) || 'невідома');
  }
  // На сайті лист повертає на цю ж сторінку, з диска – на Site URL із налаштувань Supabase.
  const returnUrl = () => (/^https?:$/.test(location.protocol) ? location.origin + location.pathname : undefined);
  const hasSavedSession = () => !!localStorage.getItem(AUTH_KEY);

  async function run(promise) {
    try {
      const { data, error } = await promise;
      return error ? { error: explain(error), code: error.code } : { data };
    } catch (e) { return { error: explain(e), code: e.code }; }
  }

  async function pullTable(table) {
    const size = 1000, rows = [];
    for (let from = 0; ; from += size) {
      const { data, error } = await client.from(table).select('*').order(table === 'progress' ? 'item_id' : table === 'custom_items' ? 'id' : 'user_id').range(from, from + size - 1);
      if (error) throw error;
      rows.push(...data);
      if (data.length < size) return rows;
    }
  }
  async function pushRows(table, rows, conflict) {
    for (let i = 0; i < rows.length; i += 500) {
      const { error } = await client.from(table).upsert(rows.slice(i, i + 500), { onConflict: conflict });
      if (error) throw error;
    }
  }

  // 1) забрати зміни із сервера, 2) для кожного запису лишити новіший, 3) надіслати власні зміни.
  async function syncOnce(uid) {
    const { data } = await client.auth.getSession();
    if (!data.session) throw new Error('network: немає сесії');
    if (data.session.user.id !== uid) return false;
    const [progress, custom, settings] = await Promise.all(['progress', 'custom_items', 'settings'].map(pullTable));
    if (userId !== uid) return false;

    let changed = false;
    Store.mutate(s => {
      progress.forEach(r => {
        const mine = s.progress[r.item_id], row = { u: r.updated_at };
        if (!C.isNewer(row, mine)) return;
        const p = C.cleanProgress({ box: r.box, due: r.due, started: r.started, last: r.last, right: r.right_count, wrong: r.wrong_count, missed: r.missed });
        if (p) { s.progress[r.item_id] = Object.assign(p, row); delete s.dirty.progress[r.item_id]; changed = true; }
      });
      custom.forEach(r => {
        const row = { u: r.updated_at };
        if (!C.isNewer(row, s.custom[r.id])) return;
        const d = C.cleanCustom(r.kind, r.data, window.WORD_TOPICS);
        if (d) { s.custom[r.id] = { kind: r.kind, data: d, deleted: r.deleted, u: r.updated_at }; delete s.dirty.custom[r.id]; changed = true; }
      });
      settings.forEach(r => {
        if (!C.isNewer({ u: r.updated_at }, s.settings)) return;
        s.settings = Object.assign(C.cleanSettings(r.data), { u: r.updated_at }); s.dirty.settings = false; changed = true;
      });
    });

    const s = JSON.parse(JSON.stringify(Store.state));
    const pIds = Object.keys(s.dirty.progress), cIds = Object.keys(s.dirty.custom);
    await pushRows('progress', pIds.map(id => {
      const p = s.progress[id];
      return { user_id: uid, item_id: id, box: p.box, due: p.due, started: p.started, last: p.last, right_count: p.right, wrong_count: p.wrong, missed: p.missed, updated_at: p.u };
    }), 'user_id,item_id');
    await pushRows('custom_items', cIds.map(id => {
      const c = s.custom[id];
      return { user_id: uid, id, kind: c.kind, data: c.data, deleted: c.deleted, updated_at: c.u };
    }), 'user_id,id');
    if (s.dirty.settings) await pushRows('settings', [{ user_id: uid, data: C.cleanSettings(s.settings), updated_at: s.settings.u }], 'user_id');

    if (userId !== uid) return false;
    // Знімаємо позначку, лише якщо запис не змінився, поки ми його надсилали.
    Store.mutate(cur => {
      pIds.forEach(id => { if (cur.progress[id].u === s.progress[id].u) delete cur.dirty.progress[id]; });
      cIds.forEach(id => { if (cur.custom[id].u === s.custom[id].u) delete cur.dirty.custom[id]; });
      if (s.dirty.settings && cur.settings.u === s.settings.u) cur.dirty.settings = false;
    });
    return changed;
  }

  async function sync() {
    if (!client || !userId) return;
    if (running) { again = true; return; }
    if (!navigator.onLine) { hooks.onStatus('offline'); return; }
    running = true;
    const uid = userId;
    hooks.onStatus('syncing');
    try {
      const changed = await syncOnce(uid);
      if (userId === uid) { hooks.onStatus(Store.hasDirty() ? 'pending' : 'synced'); if (changed) hooks.onData(); }
    } catch (e) {
      if (!isNetwork(e)) console.error('Синхронізація', e);
      const noTables = ['42P01', 'PGRST205', '42501'].includes(e.code);
      if (userId === uid) hooks.onStatus(isNetwork(e) ? 'offline' : noTables ? 'notables' : 'error');
    } finally {
      running = false;
      if (again) { again = false; schedule(300); }
    }
  }
  function schedule(ms = 1500) { clearTimeout(timer); timer = setTimeout(sync, ms); }

  const Sync = {
    // makeClient передають лише тести; сайт бере справжній supabase-js.
    init(h, makeClient) {
      hooks = Object.assign(hooks, h);
      const cfg = window.APP_CONFIG || {};
      if (!makeClient) {
        if (!cfg.supabaseUrl || !cfg.supabaseKey) return 'missing';
        const bad = C.keyProblem(cfg.supabaseKey);
        if (bad) return bad;
        if (!/^https?:\/\/[^\s]+$/.test(cfg.supabaseUrl)) return 'bad';
      }
      const hash = new URLSearchParams(location.hash.slice(1));
      const linkError = hash.get('error_code') || hash.get('error');
      client = (makeClient || window.supabase.createClient)(cfg.supabaseUrl, cfg.supabaseKey, {
        auth: { storageKey: AUTH_KEY, persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' }
      });
      // setTimeout: усередині цього виклику не можна звертатися до client (блокування в supabase-js).
      client.auth.onAuthStateChange((event, session) => setTimeout(() => {
        if (event === 'PASSWORD_RECOVERY') hooks.onRecovery();
        if (session && session.user) {
          const fresh = userId !== session.user.id;
          userId = session.user.id;
          if (fresh) hooks.onUser({ id: session.user.id, email: session.user.email });
          schedule(100);
        } else if (event === 'SIGNED_OUT' || (event === 'INITIAL_SESSION' && !hasSavedSession())) {
          // Якщо сесія лишилася у сховищі, токен просто не вдалося оновити офлайн: працюємо далі.
          userId = null; hooks.onSignedOut();
        } else if (event === 'INITIAL_SESSION') hooks.onStatus('offline');
      }, 0));
      window.addEventListener('online', () => schedule(500));
      window.addEventListener('offline', () => userId && hooks.onStatus('offline'));
      document.addEventListener('visibilitychange', () => { if (!document.hidden && userId) schedule(300); });
      return linkError ? { linkError: MESSAGES[linkError] || 'Посилання не спрацювало. Надішліть нове.' } : '';
    },
    // Офлайн-старт: користувач відомий із минулого входу.
    resume(id) { userId = id; },
    signUp: (email, password) => run(client.auth.signUp({ email, password, options: { emailRedirectTo: returnUrl() } })),
    signIn: (email, password) => run(client.auth.signInWithPassword({ email, password })),
    resend: email => run(client.auth.resend({ type: 'signup', email, options: { emailRedirectTo: returnUrl() } })),
    forgot: email => run(client.auth.resetPasswordForEmail(email, { redirectTo: returnUrl() })),
    setPassword: password => run(client.auth.updateUser({ password })),
    signOut: () => run(client.auth.signOut({ scope: 'local' }).then(r => ({ data: true, error: r.error }))),
    sync, schedule
  };
  window.Sync = Sync;
})();
