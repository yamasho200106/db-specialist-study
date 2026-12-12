const CACHE_PREFIX = 'db-study:' + self.registration.scope + ':';
const CACHE = CACHE_PREFIX + 'v18';
const ASSETS = [
  './', './index.html', './style.css', './data.js', './questions.js', './sql-pdf-supplement.js', './curriculum.js', './ddl-function-review.js',
  './lesson-topics.js', './app.js', './practice.js', './manifest.json', './icon.png', './sql-worker-v13.js'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache =>
    cache.addAll(ASSETS.map(path => new Request(new URL(path, self.registration.scope), {cache: 'reload'})))
  ));
});

self.addEventListener('message', event => {
  if (event.data === 'activate-update') event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  const root = new URL(self.registration.scope);
  const home = event.request.mode === 'navigate' &&
    (url.pathname === root.pathname || url.pathname === root.pathname + 'index.html');
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return await cache.match(home ? root.href : event.request) || fetch(event.request);
  })());
});
