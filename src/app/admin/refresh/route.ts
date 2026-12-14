import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  if (
    request.headers.get('x-portfolio-action') !== 'refresh' ||
    request.headers.get('sec-fetch-site') === 'cross-site'
  )
    return new Response(null, { status: 403 })
  const db = await createClient()
  const { data: allowed, error } = await db.rpc('portfolio_editor')
  if (error || allowed !== true) return new Response(null, { status: 403 })
  revalidatePath('/')
  return new Response(null, { status: 204 })
}
