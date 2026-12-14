import { cache } from 'react'
import { createClient } from '@supabase/supabase-js'
import Portfolio from '@/studio/Portfolio'
// This route only uses the anonymous client and the live document.
export const dynamic = 'force-static'
export const revalidate = 60
const getSite = cache(async () => {
  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  )
  const { data, error } = await db
    .from('portfolio_documents')
    .select('body,updated_at')
    .eq('slot', 'live')
    .single()
  if (error || !data) throw Error('Portfolio unavailable')
  return data
})
export async function generateMetadata() {
  const { body } = await getSite()
  const s = body.settings[0]
  return {
    title: s.seo || s.fullName,
    description: s.summary,
    openGraph: {
      title: s.seo,
      description: s.summary,
      ...(s.og?.startsWith('https://') ? { images: [s.og] } : {}),
    },
  }
}
export default async function Home() {
  const { body, updated_at } = await getSite()
  return <Portfolio data={body} updated={updated_at} />
}
