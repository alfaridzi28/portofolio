const VERSION = 'raf-public-v2-4'
async function prune(c) {
  const assets = (await c.keys()).filter((r) => new URL(r.url).pathname.startsWith('/_next/static/'))
  await Promise.all(assets.slice(0, Math.max(0, assets.length - 96)).map((r) => c.delete(r)))
}
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches.open(VERSION).then((c) => c.addAll(['/offline.html', '/app-icon/192', '/app-icon/512'])),
  ),
)
self.addEventListener('message', (e) => {
  if (e.data === 'activate') self.skipWaiting()
  if (
    e.data?.type !== 'public-shell' ||
    !e.source ||
    new URL(e.source.url).pathname !== '/' ||
    !Array.isArray(e.data.urls)
  )
    return
  e.waitUntil(
    (async () => {
      const c = await caches.open(VERSION)
      const urls = new Set(['/manifest.webmanifest', '/app-icon/192', '/app-icon/512', '/offline.html'])
      for (const str of e.data.urls) {
        const url = new URL(str, location.origin)
        if (url.origin === location.origin && /^\/_next\/static\/.+\.(js|css|woff2)$/.test(url.pathname))
          urls.add(url.href)
      }
      await Promise.allSettled(
        Array.from(urls)
          .slice(0, 80)
          .map(async (u) => {
            if (!(await c.match(u))) await c.add(new Request(u, { credentials: 'omit' }))
          }),
      )
      await prune(c)
      const page = await fetch('/', { credentials: 'omit', cache: 'no-store' })
      if (
        page.ok &&
        !page.redirected &&
        page.headers.get('content-type')?.includes('text/html') &&
        (await page.clone().text()).includes('data-section="home"')
      )
        await c.put('/', page)
    })().catch(() => {}),
  )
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
    u.pathname.startsWith('/admin') ||
    r.method !== 'GET' ||
    r.headers.has('RSC') ||
    r.headers.has('authorization') ||
    new URL(r.referrer || '/', location.href).pathname.startsWith('/admin')
  )
    return
  const home = r.mode === 'navigate' && u.pathname === '/' && !u.search
  const asset = !u.search && /^\/(?:_next\/static\/|app-icon\/|manifest\.webmanifest$)/.test(u.pathname)
  if (!home && !asset) return
  e.respondWith(
    (async () => {
      const c = await caches.open(VERSION).catch(() => null)
      if (!c) return fetch(r)
      if (asset) {
        const saved = await c.match(r)
        if (saved) return saved
      }
      try {
        const res = await fetch(r)
        if (home && res.status >= 500) return (await c.match('/')) || res
        if (
          res.ok &&
          !res.redirected &&
          (!home || res.headers.get('content-type')?.includes('text/html'))
        ) {
          try {
            await c.put(home ? '/' : r, res.clone())
            if (asset) await prune(c)
          } catch {}
        }
        return res
      } catch {
        return (await c.match(home ? '/' : r)) || (home ? await c.match('/offline.html') : Response.error())
      }
    })(),
  )
})
