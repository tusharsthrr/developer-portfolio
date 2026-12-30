const prefix = 'tushar-portfolio-cache-';
const cacheName = prefix + 'v18';
const core = [
  './', './index.html', './style.min.css', './script.min.js', './404.html',
  './task-manager.html', './assets/fonts/fonts.css', './assets/fonts/inter.woff2',
  './assets/fonts/sora.woff2', './assets/images/avatar.webp', './assets/images/orbit.webp', './assets/images/orbit-mobile.webp',
  './assets/images/ryxenai.svg', './assets/images/ryxenai-preview.webp', './assets/images/earth-surface.webp',
  './assets/images/task-manager.webp', './cert-python-automation.webp', './screenshot-drive-1.webp', './assets/vendor/email.min.js', './assets/images/tusharpfp-small.webp', './assets/images/tusharpfp.webp'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(core)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(names => Promise.all(names
    .filter(name => name.startsWith(prefix) && name !== cacheName)
    .map(name => caches.delete(name)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || req.headers.has('range') ||
      !['document','style','script','font','image'].includes(req.destination)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    try {
      const response = await fetch(req);
      if (response.status === 200 && !url.search) {
        const copy = response.clone();
        event.waitUntil(cache.put(req, copy).catch(() => {}));
      }
      return response;
    } catch {
      return await cache.match(req, {ignoreSearch:true}) ||
        (req.mode === 'navigate' ? await cache.match('./404.html') : Response.error());
    }
  })());
});