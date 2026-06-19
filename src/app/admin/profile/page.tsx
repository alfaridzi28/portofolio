import { createClient } from '@/lib/supabase/server'
import type { Profile } from '@/types'
import Link from 'next/link'
import { updateProfileAction } from '../actions'
import { ArrowLeft, CheckCircle, AlertCircle, User } from 'lucide-react'

interface Props {
  searchParams: Promise<{ error?: string; success?: string }>
}

const inputCls =
  'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors text-sm'
const labelCls = 'block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5'

export default async function ProfileAdminPage({ searchParams }: Props) {
  const supabase = await createClient()
  const { error, success } = await searchParams

  const { data: profile } = await supabase.from('profiles').select('*').single()
  const p = profile as Profile | null

  return (
    <div className="min-h-screen p-6 md:p-10 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/dashboard" className="text-slate-500 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex items-center gap-3">
          <User className="w-5 h-5 text-indigo-400" />
          <h1 className="text-2xl font-black text-white">Edit Profil</h1>
        </div>
      </div>

      {/* Notifications */}
      {success && (
        <div className="flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 mb-6 text-emerald-400 text-sm">
          <CheckCircle className="w-4 h-4 shrink-0" />
          Profil berhasil diperbarui!
        </div>
      )}
      {error && (
        <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-6 text-red-400 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {decodeURIComponent(error)}
        </div>
      )}

      {/* Form */}
      <form action={updateProfileAction} className="glass rounded-2xl p-6 md:p-8 space-y-5">
        {p?.id && <input type="hidden" name="id" value={p.id} />}

        <div className="grid md:grid-cols-2 gap-5">
          <div>
            <label className={labelCls}>Nama Lengkap</label>
            <input name="full_name" required defaultValue={p?.full_name ?? ''} placeholder="Muhammad Yusuf Rifqi Al Faridzi" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Role / Jabatan (ID)</label>
            <input name="role" required defaultValue={p?.role ?? ''} placeholder="IT Programmer" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Role / Jabatan (EN)</label>
            <input name="role_en" defaultValue={p?.role_en ?? ''} placeholder="IT Programmer" className={inputCls} />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          <div>
            <label className={labelCls}>Bio / Tentang Saya (ID)</label>
            <textarea
              name="bio"
              rows={4}
              defaultValue={p?.bio ?? ''}
              placeholder="Tulis deskripsi singkat tentang diri Anda..."
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Bio / Tentang Saya (EN)</label>
            <textarea
              name="bio_en"
              rows={4}
              defaultValue={p?.bio_en ?? ''}
              placeholder="Write a short description about yourself..."
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          <div>
            <label className={labelCls}>Nomor Telepon</label>
            <input name="phone" defaultValue={p?.phone ?? ''} placeholder="+62 822 5861 4028" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Email</label>
            <input name="email" type="email" required defaultValue={p?.email ?? ''} placeholder="email@example.com" className={inputCls} />
          </div>
        </div>

        <div>
          <label className={labelCls}>Alamat</label>
          <input name="address" defaultValue={p?.address ?? ''} placeholder="Kota, Provinsi" className={inputCls} />
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-semibold text-sm transition-all hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25"
          >
            Simpan Perubahan
          </button>
        </div>
      </form>
    </div>
  )
}
