import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Admin — Portfolio',
  description: 'Admin dashboard untuk mengelola data portfolio.',
  robots: { index: false, follow: false },
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-slate-950">
      {children}
    </div>
  )
}
