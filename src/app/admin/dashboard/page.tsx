import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Studio from '@/studio/Studio'
export const dynamic = 'force-dynamic'
export default async function Dashboard() {
  const db = await createClient()
  const {
    data: { user },
  } = await db.auth.getUser()
  if (!user) redirect('/admin/login')
  const { data: allowed } = await db.rpc('portfolio_editor')
  if (!allowed) redirect('/admin/login')
  const { data } = await db.from('portfolio_documents').select('*')
  const draft = data?.find((x) => x.slot === 'draft'),
    live = data?.find((x) => x.slot === 'live')
  if (!draft || !live) throw Error('Data studio tidak tersedia')
  return <Studio draft={draft} published={live} />
}
