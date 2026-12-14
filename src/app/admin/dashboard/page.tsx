import { superadmin } from '@/lib/superadmin'
import Studio from '@/studio/Studio'
export const dynamic = 'force-dynamic'
export default async function Dashboard() {
  const db = await superadmin()
  const { data } = await db.from('portfolio_documents').select('*')
  const draft = data?.find((x) => x.slot === 'draft'),
    live = data?.find((x) => x.slot === 'live')
  if (!draft || !live) throw Error('Data studio tidak tersedia')
  return <Studio draft={draft} published={live} />
}
