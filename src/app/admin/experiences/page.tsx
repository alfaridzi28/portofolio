import { createClient } from '@/lib/supabase/server'
import type { Experience } from '@/types'
import Link from 'next/link'
import {
  createExperienceAction,
  updateExperienceAction,
  deleteExperienceAction,
} from '../actions'
import { Plus, Pencil, ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react'
import DeleteButton from '@/components/admin/DeleteButton'

interface Props {
  searchParams: Promise<{ edit?: string; error?: string; success?: string }>
}

function formatDate(dateStr: string | null) {
  if (!dateStr) return 'Sekarang'
  return new Date(dateStr).toLocaleDateString('id-ID', { year: 'numeric', month: 'short' })
}

// ── SHARED INPUT STYLES ────────────────────────────────────────────────────
const inputCls =
  'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors text-sm'
const labelCls = 'block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5'

// ── FORM COMPONENT ─────────────────────────────────────────────────────────
function ExperienceForm({
  experience,
}: {
  experience?: Experience
}) {
  const isEdit = !!experience
  const action = isEdit ? updateExperienceAction : createExperienceAction

  return (
    <form action={action} className="glass rounded-2xl p-6 space-y-4">
      <h2 className="font-bold text-white text-lg mb-4">
        {isEdit ? '✏️ Edit Pengalaman' : '➕ Tambah Pengalaman Baru'}
      </h2>

      {isEdit && <input type="hidden" name="id" value={experience.id} />}

      <div>
        <div>
          <label className={labelCls}>Nama Perusahaan</label>
          <input
            name="company"
            required
            defaultValue={experience?.company}
            placeholder="PT Sigma Cipta Caraka"
            className={inputCls}
          />
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Posisi / Role (ID)</label>
          <input
            name="role"
            required
            defaultValue={experience?.role}
            placeholder="Programmer"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Posisi / Role (EN)</label>
          <input
            name="role_en"
            defaultValue={experience?.role_en ?? ''}
            placeholder="Programmer"
            className={inputCls}
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Tanggal Mulai</label>
          <input
            name="start_date"
            type="date"
            required
            defaultValue={experience?.start_date?.slice(0, 10)}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Tanggal Selesai (kosongkan = Sekarang)</label>
          <input
            name="end_date"
            type="date"
            defaultValue={experience?.end_date?.slice(0, 10) ?? ''}
            className={inputCls}
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Deskripsi (ID)</label>
          <textarea
            name="description"
            rows={5}
            required
            defaultValue={experience?.description?.join('\n')}
            placeholder="Membuat website SQM menggunakan Laravel.&#10;Membuat integrasi sistem menggunakan Python."
            className={inputCls}
          />
          <p className="text-xs text-slate-600 mt-1">Tulis setiap poin di baris baru (Enter).</p>
        </div>
        <div>
          <label className={labelCls}>Deskripsi (EN)</label>
          <textarea
            name="description_en"
            rows={5}
            defaultValue={experience?.description_en?.join('\n') ?? ''}
            placeholder="Created SQM website using Laravel.&#10;Built system integration using Python."
            className={inputCls}
          />
          <p className="text-xs text-slate-600 mt-1">Write each point on a new line (Enter).</p>
        </div>
      </div>

      <div>
        <label className={labelCls}>Tech Stack (pisahkan dengan koma)</label>
        <input
          name="tech_stack"
          defaultValue={experience?.tech_stack?.join(', ')}
          placeholder="Laravel, Python, PostgreSQL"
          className={inputCls}
        />
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-semibold text-sm transition-all hover:scale-105"
        >
          {isEdit ? <><Pencil className="w-4 h-4" /> Simpan Perubahan</> : <><Plus className="w-4 h-4" /> Tambah</>}
        </button>
        {isEdit && (
          <Link
            href="/admin/experiences"
            className="px-6 py-2.5 glass rounded-xl text-sm text-slate-400 hover:text-white transition-colors"
          >
            Batal
          </Link>
        )}
      </div>
    </form>
  )
}

// ── PAGE ───────────────────────────────────────────────────────────────────
export default async function ExperiencesAdminPage({ searchParams }: Props) {
  const supabase = await createClient()
  const { edit, error, success } = await searchParams

  const { data: experiences } = await supabase
    .from('experiences')
    .select('*')
    .order('start_date', { ascending: false })

  const editingExp = edit
    ? experiences?.find((e: Experience) => e.id === edit)
    : undefined

  return (
    <div className="min-h-screen p-6 md:p-10 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link
          href="/admin/dashboard"
          className="text-slate-500 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-black text-white">Kelola Pengalaman</h1>
      </div>

      {/* Toast notifications */}
      {success && (
        <div className="flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 mb-6 text-emerald-400 text-sm">
          <CheckCircle className="w-4 h-4 shrink-0" />
          {success === 'created' && 'Pengalaman berhasil ditambahkan!'}
          {success === 'updated' && 'Pengalaman berhasil diperbarui!'}
          {success === 'deleted' && 'Pengalaman berhasil dihapus!'}
        </div>
      )}
      {error && (
        <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-6 text-red-400 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {decodeURIComponent(error)}
        </div>
      )}

      {/* Form — edit or create */}
      <div className="mb-8">
        <ExperienceForm experience={editingExp} />
      </div>

      {/* Experience list */}
      <div className="space-y-4">
        <h2 className="font-bold text-slate-400 text-sm uppercase tracking-widest">
          Data Tersimpan ({experiences?.length ?? 0})
        </h2>

        {experiences?.map((exp: Experience) => (
          <div
            key={exp.id}
            className={`glass rounded-2xl p-5 transition-all ${
              edit === exp.id ? 'border-indigo-500/50' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h3 className="font-bold text-white">{exp.company}</h3>
                  <span className="text-xs glass rounded-full px-2 py-0.5 text-slate-400">
                    {formatDate(exp.start_date)} — {formatDate(exp.end_date)}
                  </span>
                </div>
                <p className="text-indigo-400 text-sm font-medium mb-2">{exp.role}</p>
                <div className="flex flex-wrap gap-1.5">
                  {exp.tech_stack?.map((t: string) => (
                    <span key={t} className="text-xs bg-slate-800 text-slate-400 rounded-full px-2 py-0.5">
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 shrink-0">
                <Link
                  href={`/admin/experiences?edit=${exp.id}`}
                  className="p-2 glass rounded-lg text-slate-400 hover:text-indigo-400 hover:border-indigo-500/30 transition-colors"
                  aria-label="Edit"
                >
                  <Pencil className="w-4 h-4" />
                </Link>

                <DeleteButton
                  action={deleteExperienceAction}
                  id={exp.id}
                  confirmMessage={`Hapus pengalaman di ${exp.company}?`}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
