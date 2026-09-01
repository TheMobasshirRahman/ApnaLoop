// Minimal hand-written service worker (no Workbox/next-pwa dependency —
// this app-shell caching pattern is simple enough to write directly).
const CACHE_NAME = 'apnaloop-shell-v1';
const OFFLINE_URL = '/offline';
const APP_SHELL = ['/', OFFLINE_URL];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Navigations: network-first (always try to get the live page), falling
  // back to a cached offline shell when there's no connection.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match(OFFLINE_URL).then((res) => res || caches.match('/')))
    );
    return;
  }

  // Built static assets and images: cache-first — these are content-hashed
  // or rarely change, so serving from cache on a metered/3G connection is
  // both faster and cheaper for the user.
  if (url.pathname.startsWith('/_next/static/') || request.destination === 'image') {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          return response;
        });
      })
    );
  }
});
