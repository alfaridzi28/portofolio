'use client'
import { useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
export function PasswordFields() {
  return (
    <>
      <label>
        Kata sandi baru
        <input
          name="password"
          type="password"
          required
          autoComplete="new-password"
          minLength={12}
          maxLength={72}
        />
      </label>
      <label>
        Ulangi kata sandi
        <input
          name="repeat"
          required
          type="password"
          minLength={12}
          maxLength={72}
          autoComplete="new-password"
        />
      </label>
      <p>
        Gunakan minimal 12 karakter dengan huruf besar, huruf kecil, angka, dan simbol. Maksimal 72 byte.
      </p>
    </>
  )
}
export function readPassword(form) {
  const pass = String(form.get('password'))
  if (pass !== form.get('repeat')) throw Error('Kedua kata sandi berbeda.')
  if (
    pass.length < 12 ||
    new TextEncoder().encode(pass).length > 72 ||
    !/[A-Z]/.test(pass) ||
    !/[a-z]/.test(pass) ||
    !/[0-9]/.test(pass) ||
    !/[^a-zA-Z0-9\s]/.test(pass)
  )
    throw Error('Periksa panjang dan kombinasi karakter kata sandi.')
  return pass
}
export default function Password() {
  const [message, note] = useState(''),
    [busy, work] = useState(false)
  const lock = useRef(false)
  async function save(e) {
    e.preventDefault()
    if (lock.current) return
    lock.current = true
    work(true)
    note('')
    const form = e.currentTarget
    try {
      const password = readPassword(new FormData(form))
      const db = createClient()
      const { data, error } = await db.rpc('portfolio_editor')
      if (error || !data) throw Error('Silakan masuk lagi dan verifikasi OTP.')
      const result = await db.auth.updateUser({ password })
      if (result.error) throw Error('Kata sandi belum diubah. Masuk ulang lalu coba dengan sandi berbeda.')
      form.reset()
      note('Kata sandi sudah diperbarui.')
    } catch (err) {
      note(err.message)
    } finally {
      work(false)
      lock.current = false
    }
  }
  return (
    <article>
      <form className="fields" onSubmit={save}>
        <PasswordFields />
        <div className="ownerActions">
          <button disabled={busy}>Ganti kata sandi</button>
        </div>
        <p role="status">{message}</p>
      </form>
    </article>
  )
}
