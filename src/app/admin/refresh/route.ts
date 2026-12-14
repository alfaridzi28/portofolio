import { revalidatePath } from 'next/cache'
import { authorizedClient } from '@/lib/superadmin'

export async function POST(request: Request) {
  if (
    request.headers.get('x-portfolio-action') !== 'refresh' ||
    request.headers.get('sec-fetch-site') !== 'same-origin'
  )
    return new Response(null, { status: 403 })
  if (!(await authorizedClient())) return new Response(null, { status: 403 })
  revalidatePath('/')
  return new Response(null, { status: 204 })
}
