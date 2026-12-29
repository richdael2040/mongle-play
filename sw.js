const version = 'mongle-play-v15'
const files = [
  './',
  './index.html',
  './app.webmanifest',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png',
  './app.js',
  './bgm.js',
  './style.css',
  './play.css',
  './art.js',
  './kit.js',
  './store.js',
  './props.js',
  './doll.js',
  './chibi-data.js',
  './chibi-render.js',
  './places.js',
  './sheets.js',
  './paint.js',
  './dress.js',
  './album.js',
  './board-games.js',
  './search.js',
  './shop.js',
  './words.js',
  './dictionary.js',
  './pets.js',
  './pet-friends.js',
  './pet-fx.js',
  './pet-games.js',
  './pet-decor.js',
  './pets.css',
  './pet-art.css',
  './assets/friends.webp',
  './assets/gecko.webp',
  './assets/gecko-trip.webp',
  './assets/playroom.webp',
  './assets/journeys.webp',
  './assets/dress/base.webp',
  './assets/dress/hair_back.webp',
  './assets/dress/hair_front.webp',
  './assets/dress/top.webp',
  './assets/dress/bottom.webp',
  './assets/dress/dress.webp',
  './assets/dress/idol.webp',
  './assets/dress/socks.webp',
  './assets/dress/socks_back.webp',
  './assets/dress/socks_front.webp',
  './assets/dress/shoes.webp',
  './assets/dress/shoes_back.webp',
  './assets/dress/shoes_front.webp',
  './assets/dress/headband.webp',
  './assets/dress/ribbon.webp',
  './assets/dress/acc.webp',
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
// 온라인에서는 항상 최신 버전을 먼저 받고(캐시 갱신), 오프라인에서는 즉시 캐시로 엽니다.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return
  e.respondWith(
    (async () => {
      const cache = await caches.open(version)
      try {
        const res = await fetch(e.request)
        if (res && res.ok) cache.put(e.request, res.clone()).catch(() => {})
        return res
      } catch {
        return (await cache.match(e.request, { ignoreSearch: true })) || Response.error()
      }
    })(),
  )
})
