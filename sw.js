// Офлайн-копія сайту: спершу мережа (щоб оновлення приходили самі), без неї або за 3 с тиші – кеш.
// Новий файл сайту треба додати в FILES. Після зміни FILES збільште номер у CACHE.
const CACHE = 'dmp-v1';
const FILES = ['./', 'index.html', 'css/style.css', 'css/fonts/geologica-latin.woff2', 'css/fonts/geologica-cyrillic.woff2',
  'data/verbs.js', 'data/words.js', 'vendor/supabase.js', 'js/theme.js', 'js/config.js', 'js/core.js', 'js/store.js', 'js/sync.js', 'js/app.js',
  'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('dmp-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Запити до Supabase та інших сайтів не чіпаємо.
  if (e.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(e.request, { ignoreSearch: true });
    const network = fetch(e.request.url, { cache: 'no-cache' }).then(r => {
      if (r.ok && cached) e.waitUntil(cache.put(url.origin + url.pathname, r.clone()));
      return r;
    });
    if (!cached) return network;
    network.catch(() => {});
    return Promise.race([
      network.then(r => (r.ok ? r : cached), () => cached),
      new Promise(done => setTimeout(() => done(cached.clone()), 3000))
    ]);
  })());
});
