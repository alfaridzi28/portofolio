import { createClient } from '@/lib/supabase/server'
import type { Skill } from '@/types'
import Link from 'next/link'
import {
  createSkillAction,
  updateSkillAction,
  deleteSkillAction,
} from '../actions'
import { Plus, Pencil, ArrowLeft, CheckCircle, AlertCircle, Zap } from 'lucide-react'
import DeleteButton from '@/components/admin/DeleteButton'

interface Props {
  searchParams: Promise<{ edit?: string; error?: string; success?: string }>
}

const inputCls =
  'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors text-sm'
const labelCls = 'block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5'

const CATEGORIES = ['Language', 'Framework', 'Database', 'Tool']

const CATEGORY_COLORS: Record<string, string> = {
  Language:  'bg-blue-500/10 text-blue-300 border-blue-500/20',
  Framework: 'bg-purple-500/10 text-purple-300 border-purple-500/20',
  Database:  'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
  Tool:      'bg-amber-500/10 text-amber-300 border-amber-500/20',
}

function SkillForm({ skill }: { skill?: Skill }) {
  const isEdit = !!skill
  const action = isEdit ? updateSkillAction : createSkillAction

  return (
    <form action={action} className="glass rounded-2xl p-6 space-y-4">
      <h2 className="font-bold text-white text-lg">
        {isEdit ? '✏️ Edit Keahlian' : '➕ Tambah Keahlian'}
      </h2>

      {isEdit && <input type="hidden" name="id" value={skill.id} />}

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Nama Skill</label>
          <input name="name" required defaultValue={skill?.name} placeholder="Python, Laravel, Docker..." className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Kategori</label>
          <select name="category" required defaultValue={skill?.category ?? 'Language'} className={inputCls}>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat} className="bg-slate-900">{cat}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex gap-3 pt-1">
        <button type="submit" className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-semibold text-sm transition-all hover:scale-105">
          {isEdit ? <><Pencil className="w-4 h-4" /> Simpan</> : <><Plus className="w-4 h-4" /> Tambah</>}
        </button>
        {isEdit && (
          <Link href="/admin/skills" className="px-6 py-2.5 glass rounded-xl text-sm text-slate-400 hover:text-white transition-colors">
            Batal
          </Link>
        )}
      </div>
    </form>
  )
}

export default async function SkillsAdminPage({ searchParams }: Props) {
  const supabase = await createClient()
  const { edit, error, success } = await searchParams

  const { data: skills } = await supabase
    .from('skills')
    .select('*')
    .order('category')
    .order('name')

  const editingSkill = edit ? skills?.find((s: Skill) => s.id === edit) : undefined

  // Group by category for display
  const grouped = (skills ?? []).reduce<Record<string, Skill[]>>((acc, skill: Skill) => {
    if (!acc[skill.category]) acc[skill.category] = []
    acc[skill.category].push(skill)
    return acc
  }, {})

  return (
    <div className="min-h-screen p-6 md:p-10 max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/dashboard" className="text-slate-500 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex items-center gap-3">
          <Zap className="w-5 h-5 text-indigo-400" />
          <h1 className="text-2xl font-black text-white">Kelola Keahlian</h1>
        </div>
      </div>

      {success && (
        <div className="flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 mb-6 text-emerald-400 text-sm">
          <CheckCircle className="w-4 h-4 shrink-0" />
          {success === 'created' && 'Skill berhasil ditambahkan!'}
          {success === 'updated' && 'Skill berhasil diperbarui!'}
          {success === 'deleted' && 'Skill berhasil dihapus!'}
        </div>
      )}
      {error && (
        <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-6 text-red-400 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {decodeURIComponent(error)}
        </div>
      )}

      <div className="mb-8">
        <SkillForm skill={editingSkill} />
      </div>

      {/* Grouped skill list */}
      <div className="space-y-6">
        <h2 className="font-bold text-slate-400 text-sm uppercase tracking-widest">
          Data Tersimpan ({skills?.length ?? 0} skill)
        </h2>

        {Object.entries(grouped).map(([category, items]) => (
          <div key={category} className="glass rounded-2xl p-5">
            <h3 className="font-bold text-slate-400 text-xs uppercase tracking-widest mb-4">{category}</h3>
            <div className="flex flex-wrap gap-2">
              {items.map((skill: Skill) => (
                <div
                  key={skill.id}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm ${CATEGORY_COLORS[skill.category] ?? 'bg-slate-500/10 text-slate-300 border-slate-500/20'} ${edit === skill.id ? 'ring-2 ring-indigo-500' : ''}`}
                >
                  <span>{skill.name}</span>
                  <div className="flex gap-1 ml-1">
                    <Link href={`/admin/skills?edit=${skill.id}`} className="opacity-60 hover:opacity-100 transition-opacity" aria-label="Edit">
                      <Pencil className="w-3 h-3" />
                    </Link>
                    <DeleteButton
                      action={deleteSkillAction}
                      id={skill.id}
                      confirmMessage={`Hapus skill ${skill.name}?`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
