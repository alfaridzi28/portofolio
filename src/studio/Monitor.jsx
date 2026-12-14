'use client'
import { useEffect, useRef, useState } from 'react'
export default function Monitor() {
  const [samples, update] = useState([]),
    [status, report] = useState('Menyiapkan pengukuran…'),
    [busy, work] = useState(false),
    [cache, note] = useState(''),
    [paused, pause] = useState(false)
  const action = useRef(null)
  useEffect(() => {
    let timer,
      request,
      disposed = false
    const connection = navigator.connection
    let saveData = !!connection?.saveData
    function changed() {
      if (saveData !== !!connection?.saveData) {
        saveData = !!connection?.saveData
        sync()
      }
    }
    function cancel() {
      clearTimeout(timer)
      request?.abort()
      request = null
      if (!disposed) work(false)
    }
    async function test(manual = false) {
      if (request || disposed || document.hidden) return
      clearTimeout(timer)
      if (!navigator.onLine) return report('Offline. Menunggu jaringan.')
      if (!manual && (paused || connection?.saveData))
        return report(paused ? 'Pengukuran otomatis dijeda.' : 'Hemat data aktif. Gunakan tes manual.')
      const c = (request = new AbortController())
      const deadline = setTimeout(() => c.abort(), 15000)
      work(true)
      report('Mengukur koneksi…')
      try {
        const start = performance.now()
        const response = await fetch('/admin/ukur', {
          headers: { 'x-portfolio-action': 'measure' },
          cache: 'no-store',
          signal: c.signal,
          redirect: 'error',
        })
        if ([401, 403].includes(response.status)) {
          disposed = true
          work(false)
          report('Sesi selesai. Silakan masuk lagi.')
          return
        }
        if (!response.ok || !response.headers.get('content-type')?.includes('application/octet-stream'))
          throw Error()
        const headers = performance.now(),
          data = await response.arrayBuffer()
        const end = performance.now()
        if (data.byteLength !== 262144) throw Error()
        if (request !== c || disposed) return
        const item = {
          mbps: ((data.byteLength * 8) / (Math.max(1, end - start) * 1000)).toFixed(2),
          response: Math.round(headers - start),
          at: new Date().toLocaleTimeString('id-ID'),
        }
        update((old) => [item, ...old].slice(0, 8))
        report(
          paused || connection?.saveData
            ? 'Tes manual selesai.'
            : 'Terhubung. Pengukuran berikutnya dalam 2 menit.',
        )
      } catch {
        if (!disposed && request === c) report('Pengukuran gagal. Periksa jaringan atau coba lagi.')
      } finally {
        clearTimeout(deadline)
        if (request === c && !disposed) {
          request = null
          work(false)
          if (!paused && !connection?.saveData && navigator.onLine && !document.hidden)
            timer = setTimeout(() => test(), 120000)
        }
      }
    }
    function sync() {
      cancel()
      if (!document.hidden) timer = setTimeout(() => test(), 350)
    }
    action.current = () => test(true)
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('offline', sync)
    window.addEventListener('online', sync)
    connection?.addEventListener?.('change', changed)
    sync()
    return () => {
      disposed = true
      cancel()
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('offline', sync)
      window.removeEventListener('online', sync)
      connection?.removeEventListener?.('change', changed)
    }
  }, [paused])
  async function clean() {
    try {
      const keys = (await caches.keys()).filter((k) => k.startsWith('raf-public-'))
      await Promise.all(keys.map((k) => caches.delete(k)))
      update([])
      note(
        'Cache PWA dan riwayat tes dibersihkan. Buka beranda saat online untuk menyiapkan salinan offline lagi.',
      )
    } catch {
      note('Browser tidak mengizinkan akses cache PWA.')
    }
  }
  return (
    <>
      <div className="ownerStats">
        <article>
          <span>Unduhan • Mbps</span>
          <strong>{samples[0]?.mbps ?? '–'}</strong>
        </article>
        <article>
          <span>Respons • ms</span>
          <strong>{samples[0]?.response ?? '–'}</strong>
        </article>
      </div>
      <article>
        <h2 role="status">{status}</h2>
        <p>
          Tiap tes memakai 256 KiB, sekitar 7,5 MiB per jam bila panel terus terbuka. Otomatis berhenti saat
          tab tersembunyi atau browser memberi sinyal hemat data.
        </p>
        <div className="ownerActions">
          <button disabled={busy} onClick={() => action.current?.()}>
            Tes sekarang
          </button>
          <button onClick={() => pause(!paused)}>{paused ? 'Lanjutkan otomatis' : 'Jeda otomatis'}</button>
        </div>
        {samples.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Waktu lokal</th>
                <th>Mbps</th>
                <th>Respons (ms)</th>
              </tr>
            </thead>
            <tbody>
              {samples.map((s, i) => (
                <tr key={i}>
                  <td>{s.at}</td>
                  <td>{s.mbps}</td>
                  <td>{s.response}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </article>
      <article>
        <h2>Penyimpanan perangkat</h2>
        <p>
          Hanya delapan hasil terakhir disimpan sementara selama panel terbuka. Anda bisa membuang salinan
          offline portofolio tanpa keluar dari CMS atau menghapus draf.
        </p>
        <div className="ownerActions">
          <button onClick={clean}>Bersihkan cache PWA</button>
        </div>
        <p role="status">{cache}</p>
      </article>
    </>
  )
}
