
const CACHE_VERSION = 'xijin-v20261217-pwa-002';

const APP_SHELL = [
  './',
  './v13-pillars.html',
  './manifest-pillars.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', event => {
  self.skipWaiting();

  event.waitUntil(
    caches.open(CACHE_VERSION).then(cache =>
      cache.addAll(APP_SHELL).catch(() => null)
    )
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_VERSION)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);

  if (req.method !== 'GET' || url.origin !== self.location.origin) {
    return;
  }

  if (
    req.mode === 'navigate' ||
    url.pathname.endsWith('/v13-pillars.html') ||
    url.pathname.endsWith('/manifest-pillars.json') ||
    url.pathname.endsWith('/sw.js')
  ) {
    event.respondWith(
      fetch(req, { cache: 'no-store' })
        .then(res => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then(cache =>
              cache.put(req, copy)
            );
          }
          return res;
        })
        .catch(() =>
          caches.match(req).then(cached =>
            cached || caches.match('./v13-pillars.html')
          )
        )
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(cached => {
      if (cached) return cached;

      return fetch(req).then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then(cache =>
            cache.put(req, copy)
          );
        }
        return res;
      });
    })
  );
});
