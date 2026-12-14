import { randomBytes } from 'node:crypto'
import { authorizedClient } from '@/lib/superadmin'
export const dynamic = 'force-dynamic'
export async function GET(request: Request) {
  const headers = {
    'Cache-Control': 'private, no-store, no-transform',
    'Content-Type': 'application/octet-stream',
    'Cross-Origin-Resource-Policy': 'same-origin',
  }
  if (
    request.headers.get('x-portfolio-action') !== 'measure' ||
    request.headers.get('sec-fetch-site') !== 'same-origin' ||
    !(await authorizedClient())
  )
    return new Response(null, { status: 403, headers })
  return new Response(new Uint8Array(randomBytes(256 * 1024)), { headers })
}
