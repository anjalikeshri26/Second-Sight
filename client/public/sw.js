// Caches the app and the obstacle model so warnings can work without internet.
const CACHE = 'second-sight-v1';
const MODEL_HOSTS = ['storage.googleapis.com', 'tfhub.dev', 'www.kaggle.com'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const html = await (await fetch('/', { cache: 'reload' })).clone().text();
      const assets = [...html.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map((m) => m[1]);
      await cache.addAll(['/', ...assets]);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  const own = url.origin === self.location.origin;
  if (request.method !== 'GET' || url.pathname.startsWith('/api/')) return;
  if (!own && !MODEL_HOSTS.includes(url.hostname)) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const page = request.mode === 'navigate';
      const saved = await cache.match(page ? '/' : request);
      if (saved && !page) return saved;
      try {
        const res = await fetch(request);
        if (res.ok) await cache.put(page ? '/' : request, res.clone());
        return res;
      } catch (e) {
        if (saved) return saved;
        throw e;
      }
    })(),
  );
});
