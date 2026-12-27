// Підставний Supabase для локальної перевірки. На опублікованому сайті не працює.
window.mockSupabase = (function () {
  'use strict';
  if (location.protocol !== 'file:' && !['localhost', '127.0.0.1'].includes(location.hostname)) {
    document.body.textContent = 'Тестова сторінка працює лише на вашому комп’ютері.';
    throw new Error('Лише локально');
  }
  const KEY = 'mock:server', AUTH = 'dmp:auth';
  const load = () => JSON.parse(localStorage.getItem(KEY) || '{"users":[],"progress":[],"custom_items":[],"settings":[]}');
  const save = s => localStorage.setItem(KEY, JSON.stringify(s));
  const pk = { progress: ['user_id', 'item_id'], custom_items: ['user_id', 'id'], settings: ['user_id'] };
  const mock = { offline: false, load, save, create };
  const fail = (code, message) => ({ data: {}, error: { code, message: message || code } });
  const net = () => ({ data: null, error: { message: 'Failed to fetch' } });

  function create() {
    let session = JSON.parse(localStorage.getItem(AUTH) || 'null'), listeners = [];
    const emit = (e, s) => listeners.forEach(f => f(e, s));
    const login = u => { session = { user: { id: u.id, email: u.email } }; localStorage.setItem(AUTH, JSON.stringify(session)); emit('SIGNED_IN', session); };
    const auth = {
      onAuthStateChange(f) { listeners.push(f); setTimeout(() => f('INITIAL_SESSION', session), 10); },
      async getSession() { return { data: { session } }; },
      async signUp({ email, password }) {
        if (mock.offline) return net();
        const s = load();
        if (s.users.some(u => u.email === email)) return { data: { user: { identities: [] }, session: null } };
        s.users.push({ id: 'user-' + (s.users.length + 1), email, password, confirmed: false }); save(s);
        return { data: { user: { identities: [{}] }, session: null } };
      },
      async signInWithPassword({ email, password }) {
        if (mock.offline) return net();
        const u = load().users.find(x => x.email === email && x.password === password);
        if (!u) return fail('invalid_credentials');
        if (!u.confirmed) return fail('email_not_confirmed');
        login(u); return { data: { session } };
      },
      async signOut() { if (mock.offline) return net(); session = null; localStorage.removeItem(AUTH); emit('SIGNED_OUT', null); return { error: null }; },
      async resend() { return { data: {} }; },
      async resetPasswordForEmail() { return { data: {} }; },
      async updateUser({ password }) { const s = load(); s.users.find(u => u.id === session.user.id).password = password; save(s); return { data: {} }; }
    };
    // Поводиться як schema.sql: свої рядки (RLS) і «новіший виграє» (тригер).
    const from = table => ({
      select: () => ({ order: () => ({ range: async (a, b) => (mock.offline ? net() : { data: load()[table].filter(r => r.user_id === session.user.id).slice(a, b + 1) }) }) }),
      async upsert(rows) {
        if (mock.offline) return net();
        const s = load();
        for (const r of rows) {
          if (r.user_id !== session.user.id) return fail('42501');
          const i = s[table].findIndex(x => pk[table].every(k => x[k] === r[k]));
          if (i < 0) s[table].push(r); else if (Date.parse(r.updated_at) >= Date.parse(s[table][i].updated_at)) s[table][i] = r;
        }
        save(s); return { data: null, error: null };
      }
    });
    mock.recover = () => emit('PASSWORD_RECOVERY', session);
    return { auth, from };
  }
  mock.confirm = email => { const s = load(); s.users.find(u => u.email === email).confirmed = true; save(s); };
  return mock;
})();
