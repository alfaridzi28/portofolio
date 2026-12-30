import Link from 'next/link'
import { BriefcaseBusiness, BookOpen, ChartNoAxesCombined, Gauge, SquarePen, KeyRound } from 'lucide-react'
const pages = [
  ['dashboard', 'Konten', SquarePen],
  ['lamaran', 'Lamaran', BriefcaseBusiness],
  ['dokumentasi', 'Dokumentasi', BookOpen],
  ['trafik', 'Trafik', ChartNoAxesCombined],
  ['koneksi', 'Koneksi', Gauge],
  ['akun', 'Akun', KeyRound],
]
export function OwnerNav({ page, before }) {
  return (
    <div className="ownerNav" role="navigation" aria-label="Superadmin">
      {pages.map(([path, label, Icon]) =>
        page === 'dashboard' && path === 'dashboard' ? null : (
          <Link
            prefetch={false}
            key={path}
            href={'/admin/' + path}
            onNavigate={before}
            aria-current={page === path ? 'page' : undefined}
          >
            <Icon size={16} />
            {label}
          </Link>
        ),
      )}
    </div>
  )
}
export function OwnerPage({ page, title, description, children }) {
  return (
    <main className="ownerPage">
      <header>
        <Link className="mark" href="/admin/dashboard" prefetch={false}>
          RAF<em>.</em>
        </Link>
        <OwnerNav page={page} />
      </header>
      <div className="ownerIntro">
        <span className="micro">Studio / Superadmin</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </main>
  )
}
