const VERSION = 'raf-public-v2-1'
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches.open(VERSION).then((c) => c.addAll(['/offline.html', '/app-icon/192', '/app-icon/512'])),
  ),
)
self.addEventListener('message', (e) => {
  if (e.data === 'activate') self.skipWaiting()
})
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith('raf-public-') && k !== VERSION) await caches.delete(k)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (e) => {
  const r = e.request,
    u = new URL(r.url)
  if (
    u.origin !== location.origin ||
    r.method !== 'GET' ||
    r.headers.has('RSC') ||
    r.headers.has('authorization')
  )
    return
  const home = r.mode === 'navigate' && u.pathname === '/' && !u.search
  const asset = /^\/(?:_next\/static\/|app-icon\/|manifest\.webmanifest$)/.test(u.pathname)
  if (!home && !asset) return
  e.respondWith(
    (async () => {
      const c = await caches.open(VERSION)
      if (asset) {
        const saved = await c.match(r)
        if (saved) return saved
      }
      try {
        const res = await fetch(r)
        if (
          res.ok &&
          !res.redirected &&
          (!home || res.headers.get('content-type')?.includes('text/html'))
        ) {
          try {
            await c.put(home ? '/' : r, res.clone())
          } catch {}
        }
        return res
      } catch {
        return (await c.match(home ? '/' : r)) || (home ? await c.match('/offline.html') : Response.error())
      }
    })(),
  )
})
