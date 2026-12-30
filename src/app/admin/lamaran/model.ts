export const stages = ['Peluang','Perlu data','Siap kirim','Terkirim','Gagal kirim','Dihubungi','Tes','Wawancara','Penawaran','Ditolak','Diterima','Arsip']
export const fields = {
  location: 'Lokasi dan cara kerja', salary: 'Gaji yang diiklankan',
  channel: 'Kanal lamaran', source: 'Tautan lowongan (https)',
  recruiter: 'Nama / tim rekrutmen', email: 'Email lamaran',
  phone: 'Nomor rekrutmen / WhatsApp', office: 'Kontak umum perusahaan',
  about: 'Tentang perusahaan', role: 'Pekerjaan dan kualifikasi',
  match: 'Pengalaman relevan dan persiapan', notes: 'Catatan dan langkah berikutnya',
  interview: 'Jadwal tes / wawancara (WIB)', deadline: 'Batas lamaran',
  subject: 'Subjek / referensi', cv: 'Versi CV',
  proof: 'Bukti pengiriman (https)', checked: 'Lowongan diperiksa',
}
export type Field = keyof typeof fields
export const keys = Object.keys(fields) as Field[]
export const multiline = ['about','role','match','notes']
export const columns = 'id, company, position_name, stage, applied_at, follow_up, profile, history, updated_at'
export type Entry = {
  id: string; company: string; position_name: string; stage: string
  applied_at: string | null; follow_up: string | null; updated_at: string
  profile: Partial<Record<Field,string>>
  history: {stage:string;at:string}[]
}
export function wib(s: string) {
  return new Date(Date.parse(s) + 7 * 3600000).toISOString().slice(0,16)
}
export function https(s?: string) {
  if (!s) return false
  try { const u = new URL(s); return u.protocol==='https:' && !u.username && !u.password }
  catch { return false }
}
function digits(s: string) {
  return s.replace(/\D/g,'').replace(/^(62|0)/,'')
}
export function matches(item: Entry, q: string) {
  const p = item.profile
  const query = q.trim().toLowerCase()
  const number = digits(query)
  if (number.length>=4 && /^[+\d(). -]+$/.test(query))
    return [p.phone,p.office].some(x=>x?.split(/[,;\n/]/).some(n=>digits(n).includes(number)))
  const haystack = [item.company,item.position_name,...Object.values(p)].join(' ').toLowerCase()
  return query.split(/\s+/).every(term=>haystack.includes(term))
}
export function pending(item: Entry) {
  return !['Ditolak','Diterima','Arsip','Gagal kirim'].includes(item.stage)
}
