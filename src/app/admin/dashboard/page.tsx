import { createClient } from '@/lib/supabase/server'
import { logoutAction } from '../actions'
import Link from 'next/link'
import { Briefcase, GraduationCap, User, Zap, LogOut, Code2 } from 'lucide-react'

const MENU_ITEMS = [
  { label: 'Profil',      href: '/admin/profile',     icon: User,          desc: 'Edit informasi profil' },
  { label: 'Pengalaman',  href: '/admin/experiences',  icon: Briefcase,     desc: 'Kelola riwayat pekerjaan' },
  { label: 'Pendidikan',  href: '/admin/educations',   icon: GraduationCap, desc: 'Kelola riwayat pendidikan' },
  { label: 'Keahlian',    href: '/admin/skills',       icon: Zap,           desc: 'Kelola daftar keahlian' },
]

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Quick stats
  const [{ count: expCount }, { count: eduCount }, { count: skillCount }] = await Promise.all([
    supabase.from('experiences').select('*', { count: 'exact', head: true }),
    supabase.from('educations').select('*', { count: 'exact', head: true }),
    supabase.from('skills').select('*', { count: 'exact', head: true }),
  ])

  return (
    <div className="min-h-screen p-6 md:p-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-3">
          <Code2 className="w-6 h-6 text-indigo-400" />
          <div>
            <h1 className="text-2xl font-black text-white">Admin Dashboard</h1>
            <p className="text-slate-500 text-sm">{user?.email}</p>
          </div>
        </div>

        <form action={logoutAction}>
          <button
            type="submit"
            className="flex items-center gap-2 glass rounded-xl px-4 py-2 text-sm text-slate-400 hover:text-red-400 hover:border-red-500/30 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Keluar
          </button>
        </form>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-10">
        {[
          { label: 'Pengalaman', value: expCount ?? 0 },
          { label: 'Pendidikan', value: eduCount ?? 0 },
          { label: 'Keahlian', value: skillCount ?? 0 },
        ].map((stat) => (
          <div key={stat.label} className="glass rounded-2xl p-5 text-center">
            <p className="text-3xl font-black gradient-text">{stat.value}</p>
            <p className="text-slate-500 text-sm mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Navigation cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {MENU_ITEMS.map(({ label, href, icon: Icon, desc }) => (
          <Link
            key={href}
            href={href}
            className="glass rounded-2xl p-6 flex items-center gap-4 hover:bg-white/10 transition-all duration-300 group"
          >
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Icon className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <p className="font-bold text-white">{label}</p>
              <p className="text-slate-500 text-sm">{desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Back to site */}
      <div className="mt-8 text-center">
        <Link href="/" className="text-slate-500 hover:text-indigo-400 text-sm transition-colors">
          ← Kembali ke halaman publik
        </Link>
      </div>
    </div>
  )
}
