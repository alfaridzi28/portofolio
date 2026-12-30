'use server'
import { authorizedClient } from '@/lib/superadmin'
import { columns, keys, stages, https, type Entry } from './model'

export async function save(form: FormData): Promise<{error:string} | {entry:Entry}> {
  const db = await authorizedClient()
  if (!db) return {error:'Sesi berakhir. Masuk kembali dengan OTP.'}
  const get = (k:string) => String(form.get(k) ?? '').trim()
  const company = get('company'), position_name = get('position_name'), stage = get('stage')
  const profile = Object.fromEntries(keys.map(k=>[k,get(k)]))
  if (!company || !position_name || !stages.includes(stage))
    return {error:'Periksa perusahaan, jabatan dan status.'}
  if ([profile.source,profile.proof].some(x=>x && !https(x)))
    return {error:'Gunakan tautan https yang valid.'}
  const time = get('applied_at')
  if (stage==='Terkirim' && !time) return {error:'Isi waktu pengiriman sesuai bukti.'}
  const applied_at = time ? new Date(time + '+07:00') : null
  if (applied_at && (!Number.isFinite(+applied_at) || +applied_at>Date.now()))
    return {error:'Periksa kembali waktu pengiriman dalam WIB.'}
  const row = { company, position_name, stage, profile,
    applied_at: applied_at?.toISOString() ?? null, follow_up:get('follow_up') || null }
  const table = db.from('portfolio_applications')
  const mutation = get('id') ? table.update(row).eq('id',get('id')).eq('updated_at',get('updated_at')) : table.insert(row)
  const { data, error } = await mutation.select(columns).maybeSingle()
  if (error) return {error:'Data belum tersimpan. Periksa isian dan koneksi Anda.'}
  if (!data) return {error:'Catatan telah berubah. Salin perubahan lalu muat ulang halaman.'}
  return {entry:data as Entry}
}
