const CACHE_NAME = 'cfv-card-assets-v1';

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith('/assets/')) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(url.pathname);
      if (cached) {
        return cached;
      }
      const networkResp = await fetch(req);
      if (networkResp && networkResp.ok) {
        cache.put(url.pathname, networkResp.clone()).catch(() => {});
      }
      return networkResp;
    })
  );
});
