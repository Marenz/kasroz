/**
 * Offline Service Worker for KASROZ Trainer (PWA)
 * Network-first for HTML/JS/CSS so updates always land cleanly, with full offline fallback cache.
 */

const CACHE_NAME = 'kasroz-trainer-v16';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css?v=16',
  './manifest.webmanifest',
  './privacy.html',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './js/app.js?v=16',
  './js/audio.js?v=16',
  './js/corpus.js?v=16',
  './js/languages.js?v=16',
  './js/layout.js?v=16',
  './js/srs.js?v=16',
  './js/storage.js?v=16',
  './js/swipe-decoder.js?v=16',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.pathname.includes('/api/')) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && url.origin === self.location.origin) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
  );
});
