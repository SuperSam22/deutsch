// Офлайн-копія сайту: спершу мережа (щоб оновлення приходили самі), без неї або за 3 с тиші – кеш.
// Новий файл сайту треба додати в FILES. Після зміни FILES збільште номер у CACHE.
const CACHE = 'dmp-v2';
const FILES = ['./', 'index.html', 'css/style.css', 'css/fonts/geologica-latin.woff2', 'css/fonts/geologica-cyrillic.woff2',
  'data/verbs.js', 'data/words.js', 'audio/index.js', 'vendor/supabase.js', 'js/theme.js', 'js/config.js', 'js/core.js', 'js/audio.js', 'js/store.js', 'js/sync.js', 'js/app.js',
  'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'];

const AUDIO = 'deutsch-audio';   // MP3 не змінюються (ім'я = хеш тексту), тому лежать окремо й переживають оновлення

// Safari просить звук частинами (Range), а кеш зберігає файл цілим.
async function audio(req) {
  const cache = await caches.open(AUDIO), url = req.url.split('?')[0];
  let r = await cache.match(url);
  if (!r) {
    r = await fetch(url);
    if (r.status !== 200) return r;
    await cache.put(url, r.clone()).catch(() => {});   // немає місця: просто граємо з мережі
  }
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || '');
  if (!m) return r;
  const body = await r.arrayBuffer(), from = +m[1], to = Math.min(m[2] ? +m[2] : Infinity, body.byteLength - 1);
  if (from > to) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${body.byteLength}` } });
  return new Response(body.slice(from, to + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes',
    'Content-Length': String(to - from + 1), 'Content-Range': `bytes ${from}-${to}/${body.byteLength}` } });
}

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
  if (url.pathname.endsWith('.mp3')) { e.respondWith(audio(e.request)); return; }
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
