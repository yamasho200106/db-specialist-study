// Retain this filename at the old publish root so earlier DB workers can update.
const root = new URL(self.registration.scope);
const cachePrefix = 'cert-study:hub:' + root.href + ':';
const cacheName = cachePrefix + 'v1';
const home = new URL('./index.html', root).href;
const assets = ['./index.html', './hub.css', './hub.js', './db/icon.png'];
const assetUrls = new Set(assets.map(path => new URL(path, root).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([...assetUrls].map(url => new Request(url, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(cachePrefix) && key !== cacheName) await caches.delete(key);
    }
    // The legacy root registration cached the old DB entry point.
    const legacyPrefix = 'db-study:' + root.href + ':';
    for (const key of await caches.keys()) {
      if (key.startsWith(legacyPrefix)) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const entry = event.request.mode === 'navigate' && url.origin === root.origin &&
    (url.pathname === root.pathname || url.pathname === new URL(home).pathname);
  // In a child app, its own worker controls offline navigation and SQL assets.
  if (!entry && (event.request.mode === 'navigate' || !assetUrls.has(url.href))) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(entry ? home : event.request) || fetch(event.request);
  })());
});
