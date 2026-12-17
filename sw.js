self.addEventListener('install', event => {
  // cache the essential assets
  event.waitUntil(caches.open('sber-treinazer-v1').then(cache => {
    return cache.addAll([
      './',
      './index.html',
      './app.js',
      './style.css',
      './manifest.webmanifest',
      './icon.svg',
      './icon-192.png',
      './icon-512.png',
      './questions.js'
    ]);
  }));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== 'sber-treinazer-v1').map(k => caches.delete(k)))
  ));
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  event.respondWith(caches.match(event.request).then(response => {
    return response || fetch(event.request);
  }));
});
