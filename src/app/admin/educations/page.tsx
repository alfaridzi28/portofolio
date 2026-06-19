import { createClient } from '@/lib/supabase/server'
import type { Education } from '@/types'
import Link from 'next/link'
import {
  createEducationAction,
  updateEducationAction,
  deleteEducationAction,
} from '../actions'
import { Plus, Pencil, ArrowLeft, CheckCircle, AlertCircle, GraduationCap } from 'lucide-react'
import DeleteButton from '@/components/admin/DeleteButton'

interface Props {
  searchParams: Promise<{ edit?: string; error?: string; success?: string }>
}

const inputCls =
  'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors text-sm'
const labelCls = 'block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5'

function EducationForm({ education }: { education?: Education }) {
  const isEdit = !!education
  const action = isEdit ? updateEducationAction : createEducationAction

  return (
    <form action={action} className="glass rounded-2xl p-6 space-y-4">
      <h2 className="font-bold text-white text-lg">
        {isEdit ? '✏️ Edit Pendidikan' : '➕ Tambah Pendidikan'}
      </h2>

      {isEdit && <input type="hidden" name="id" value={education.id} />}

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Nama Institusi (ID)</label>
          <input name="institution" required defaultValue={education?.institution} placeholder="Universitas / Sekolah" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Nama Institusi (EN)</label>
          <input name="institution_en" defaultValue={education?.institution_en ?? ''} placeholder="University / School" className={inputCls} />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Jurusan / Program (ID)</label>
          <input name="major" required defaultValue={education?.major} placeholder="Teknik Informatika" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Jurusan / Program (EN)</label>
          <input name="major_en" defaultValue={education?.major_en ?? ''} placeholder="Informatics Engineering" className={inputCls} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Tahun Mulai</label>
          <input name="start_year" type="number" required min="1990" max="2099" defaultValue={education?.start_year} placeholder="2018" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Tahun Selesai (kosong = Sekarang)</label>
          <input name="end_year" type="number" min="1990" max="2099" defaultValue={education?.end_year ?? ''} placeholder="2020" className={inputCls} />
        </div>
      </div>

      <div>
        <label className={labelCls}>Deskripsi (opsional)</label>
        <input name="description" defaultValue={education?.description ?? ''} placeholder="Keterangan tambahan..." className={inputCls} />
      </div>

      <div className="flex gap-3 pt-1">
        <button type="submit" className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-semibold text-sm transition-all hover:scale-105">
          {isEdit ? <><Pencil className="w-4 h-4" /> Simpan</> : <><Plus className="w-4 h-4" /> Tambah</>}
        </button>
        {isEdit && (
          <Link href="/admin/educations" className="px-6 py-2.5 glass rounded-xl text-sm text-slate-400 hover:text-white transition-colors">
            Batal
          </Link>
        )}
      </div>
    </form>
  )
}

export default async function EducationsAdminPage({ searchParams }: Props) {
  const supabase = await createClient()
  const { edit, error, success } = await searchParams

  const { data: educations } = await supabase
    .from('educations')
    .select('*')
    .order('start_year', { ascending: false })

  const editingEdu = edit ? educations?.find((e: Education) => e.id === edit) : undefined

  return (
    <div className="min-h-screen p-6 md:p-10 max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/dashboard" className="text-slate-500 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex items-center gap-3">
          <GraduationCap className="w-5 h-5 text-indigo-400" />
          <h1 className="text-2xl font-black text-white">Kelola Pendidikan</h1>
        </div>
      </div>

      {success && (
        <div className="flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 mb-6 text-emerald-400 text-sm">
          <CheckCircle className="w-4 h-4 shrink-0" />
          {success === 'created' && 'Pendidikan berhasil ditambahkan!'}
          {success === 'updated' && 'Pendidikan berhasil diperbarui!'}
          {success === 'deleted' && 'Pendidikan berhasil dihapus!'}
        </div>
      )}
      {error && (
        <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-6 text-red-400 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {decodeURIComponent(error)}
        </div>
      )}

      <div className="mb-8">
        <EducationForm education={editingEdu} />
      </div>

      <div className="space-y-4">
        <h2 className="font-bold text-slate-400 text-sm uppercase tracking-widest">
          Data Tersimpan ({educations?.length ?? 0})
        </h2>

        {educations?.map((edu: Education) => (
          <div key={edu.id} className={`glass rounded-2xl p-5 flex items-center justify-between gap-4 ${edit === edu.id ? 'border-indigo-500/50' : ''}`}>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <p className="font-bold text-white text-sm">{edu.major}</p>
                <span className="text-xs glass rounded-full px-2 py-0.5 text-slate-400">
                  {edu.start_year} — {edu.end_year ?? 'Sekarang'}
                </span>
              </div>
              <p className="text-slate-400 text-xs">{edu.institution}</p>
            </div>
            <div className="flex gap-2 shrink-0">
              <Link href={`/admin/educations?edit=${edu.id}`} className="p-2 glass rounded-lg text-slate-400 hover:text-indigo-400 hover:border-indigo-500/30 transition-colors" aria-label="Edit">
                <Pencil className="w-4 h-4" />
              </Link>
              <DeleteButton
                action={deleteEducationAction}
                id={edu.id}
                confirmMessage={`Hapus data pendidikan ${edu.major}?`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
