import { createClient } from '@/lib/supabase/server'
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(id)) return new Response(null, { status: 404 })
  const db = await createClient()
  const { data } = await db.from('portfolio_media').select('payload,mime').eq('id', id).maybeSingle()
  if (!data || !['image/png', 'image/jpeg', 'image/webp', 'application/pdf'].includes(data.mime))
    return new Response(null, { status: 404 })
  return new Response(new Uint8Array(Buffer.from(data.payload, 'base64')), {
    headers: {
      'Content-Type': data.mime,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    },
  })
}
