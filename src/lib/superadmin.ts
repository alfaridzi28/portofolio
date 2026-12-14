import 'server-only'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function authorizedClient() {
  const db = await createClient()
  const {
    data: { user },
    error,
  } = await db.auth.getUser()
  if (error || !user) return null
  const check = await db.rpc('portfolio_editor')
  return !check.error && check.data === true ? db : null
}
export async function superadmin() {
  const db = await authorizedClient()
  if (!db) redirect('/admin/login')
  return db
}
