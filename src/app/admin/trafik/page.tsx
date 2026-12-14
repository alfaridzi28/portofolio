import { superadmin } from '@/lib/superadmin'
import { OwnerPage } from '@/studio/OwnerNav'
import Link from 'next/link'
export const dynamic = 'force-dynamic'
const names: Record<string, string> = {
  home: 'Beranda',
  about: 'Tentang',
  career: 'Pengalaman',
  skills: 'Keahlian',
  ai: 'Alat AI',
  projects: 'Karya',
  education: 'Pendidikan',
  contact: 'Kontak',
  other: 'Bagian lain',
}
type Item = { area: string; previous: string; total: number }
type Day = { day: string; total: number; people: number }
function ranking(items: Item[] | null, flow = false) {
  if (!items?.length)
    return <p>Belum ada {flow ? 'perpindahan' : 'bagian yang tercatat'} dalam periode ini.</p>
  return (
    <ol>
      {items.map((x) => (
        <li key={(x.previous || '') + x.area}>
          <span>
            {flow ? names[x.previous] + ' → ' : ''}
            {names[x.area]}
          </span>
          <b>{x.total}</b>
          <meter min={0} max={items[0].total} value={x.total} aria-label={names[x.area]} />
        </li>
      ))}
    </ol>
  )
}
export default async function Traffic({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const db = await superadmin()
  const days = Number((await searchParams).days)
  const period = [1, 7, 30].includes(days) ? days : 7
  const { data: d, error } = await db.rpc('portfolio_traffic', { days: period })
  const today = new Date(new Date().getTime() + 7 * 3600000)
  const series = Array.from({ length: period }, (_, i) => {
    const day = new Date(+today - (period - 1 - i) * 86400000).toISOString().slice(0, 10)
    return d?.trend?.find((x: Day) => x.day === day) || { day, total: 0, people: 0 }
  })
  const peak = Math.max(1, ...series.map((x) => x.total))
  return (
    <OwnerPage
      page="trafik"
      title="Jejak kunjungan"
      description="Hanya kunjungan yang diizinkan. Angka dihitung per hari dalam WIB sejak fitur aktif."
    >
      <div className="ownerActions">
        {[1, 7, 30].map((n) => (
          <Link
            key={n}
            prefetch={false}
            href={'/admin/trafik?days=' + n}
            aria-current={period === n ? 'page' : undefined}
          >
            {n === 1 ? 'Hari ini' : n + ' hari'}
          </Link>
        ))}
        <a href={'/admin/trafik?days=' + period}>Muat ulang ↻</a>
      </div>
      {error || !d ? (
        <p role="alert">Laporan belum tersedia. Periksa sesi dan muat ulang.</p>
      ) : (
        <>
          <div className="ownerStats">
            {[
              ['Browser unik', d.people],
              ['Kunjungan', d.views],
              ['Layar kecil', d.small],
              ['Dari situs lain', d.external],
            ].map(([label, v]) => (
              <article key={label}>
                <span>{label}</span>
                <strong>{v.toLocaleString('id-ID')}</strong>
              </article>
            ))}
          </div>
          <article>
            <h2>Kunjungan per hari</h2>
            {d.views ? (
              <>
                <div className="dayBars" aria-hidden="true">
                  {series.map((x) => (
                    <div
                      key={x.day}
                      title={x.day + ' · ' + x.total}
                      style={{ height: (x.total / peak) * 100 + '%' }}
                    />
                  ))}
                </div>
                <div className="axis">
                  <span>{series[0].day}</span>
                  <span>Puncak {peak}</span>
                  <span>{series.at(-1).day}</span>
                </div>
                <details>
                  <summary>Lihat rincian harian</summary>
                  <table>
                    <thead>
                      <tr>
                        <th>Tanggal</th>
                        <th>Kunjungan</th>
                        <th>Browser</th>
                      </tr>
                    </thead>
                    <tbody>
                      {series.map((x) => (
                        <tr key={x.day}>
                          <td>{x.day}</td>
                          <td>{x.total}</td>
                          <td>{x.people}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </details>
              </>
            ) : (
              <p>Belum ada kunjungan dengan izin. Data akan muncul setelah pengunjung memilih Izinkan.</p>
            )}
          </article>
          <div className="ownerPair">
            <article>
              <h2>Alur kunjungan</h2>
              <p>Hingga 12 perpindahan teratas.</p>
              {ranking(d.flows, true)}
            </article>
            <article>
              <h2>Bagian yang dibaca</h2>
              <p>Sekali per bagian dalam satu kunjungan.</p>
              {ranking(d.areas)}
            </article>
          </div>
          <article>
            <h2>Pengunjung yang memperkenalkan diri</h2>
            <p>Hingga 25 nama panggilan terbaru. Nama diisi sendiri dan belum diverifikasi.</p>
            {d.names?.length ? (
              <ul>
                {d.names.map((x: { nickname: string; day: string }, i: number) => (
                  <li key={i}>
                    <bdi>{x.nickname}</bdi>
                    <span>{x.day}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p>Belum ada yang membagikan nama.</p>
            )}
          </article>
          <p>
            Memuat ulang halaman dihitung sebagai kunjungan baru. Satu orang dapat memakai beberapa browser.
            Layar kecil berarti lebar di bawah 800 piksel.
          </p>
        </>
      )}
    </OwnerPage>
  )
}
