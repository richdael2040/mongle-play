const version = 'mongle-play-v3'
const files = [
  './',
  './index.html',
  './app.webmanifest',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png',
  './app.js',
  './style.css',
  './art.js',
  './studio.js',
  './games.js',
  './pets.js',
  './pet-friends.js',
  './pet-fx.js',
  './pet-games.js',
  './pet-decor.js',
  './pets.css',
  './pet-art.css',
  './assets/friends.webp',
  './assets/playroom.webp',
  './assets/journeys.webp',
  './fonts/jua-korean-400-normal.woff2',
  './fonts/jua-latin-400-normal.woff2',
]
self.addEventListener('install', (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(version)
      await cache.addAll(files.map((f) => new Request(f, { cache: 'reload' })))
      await self.skipWaiting()
    })(),
  ),
)
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(
        keys
          .filter((k) => k.startsWith('mongle-play-v') && k !== version)
          .map((k) => caches.delete(k)),
      )
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return
  e.respondWith(
    (async () => {
      const cache = await caches.open(version)
      return (await cache.match(e.request, { ignoreSearch: true })) || fetch(e.request)
    })(),
  )
})
