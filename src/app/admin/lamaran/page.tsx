import { superadmin } from '@/lib/superadmin'
import { OwnerPage } from '@/studio/OwnerNav'
import { columns, type Entry } from './model'
import Tracker from './Tracker'
import './jobs.css'

export const dynamic = 'force-dynamic'

export default async function Applications() {
  const db = await superadmin()
  const entries: Entry[] = []
  let failed = false
  for (;;) {
    const { data, error } = await db.from('portfolio_applications').select(columns)
      .order('updated_at', { ascending: false }).order('id').range(entries.length, entries.length+199)
    if (error || !data) { failed = true; break }
    entries.push(...data as Entry[])
    if (data.length < 200) break
  }
  return <OwnerPage page="lamaran" title="Lamaran saya"
    description="Cari nomor yang menghubungi Anda atau buka detail untuk mengingat posisi dan isi lamaran. Hanya terlihat oleh Anda.">
    {failed ? <p role="alert">Data belum bisa dimuat. Periksa koneksi dan masuk kembali.</p> :
      <Tracker initial={entries} now={new Date().toISOString()} />}
  </OwnerPage>
}
