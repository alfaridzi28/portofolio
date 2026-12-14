'use client'
import { useState, useRef } from 'react'
import { motion as M, AnimatePresence, MotionConfig } from 'motion/react'
import { ArrowRight, ArrowLeft, Check, ShieldCheck, LoaderCircle, Eye, EyeOff } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
export default function Login({ backup = false, done = () => {} }) {
  const [phase, set] = useState(backup ? 'pair' : 'login'),
    [code, enter] = useState(''),
    [factor, setFactor] = useState(''),
    [qr, pair] = useState(null),
    [error, message] = useState(''),
    [busy, work] = useState(false),
    [visible, toggle] = useState(false),
    [factors, change] = useState([])
  const input = useRef(null)
  const db = createClient()
  async function setup() {
    const { data, error } = await db.auth.mfa.listFactors()
    if (error) throw Error('Daftar Authenticator belum bisa dibuka. Coba lagi.')
    if (!backup && data.totp.length) {
      change(data.totp)
      setFactor(data.totp[0].id)
      pair(null)
    } else {
      const { data: enrollment, error: problem } = await db.auth.mfa.enroll({
        factorType: 'totp',
        issuer: 'Rifqi Portfolio',
        friendlyName: 'Rifqi ' + new Date().toISOString().slice(0, 19),
      })
      if (problem) throw Error('Pendaftaran Authenticator gagal. Periksa pengaturan MFA di Supabase.')
      pair(enrollment.totp)
      setFactor(enrollment.id)
    }
    set('otp')
  }
  async function submit(e) {
    e.preventDefault()
    if (busy) return
    work(true)
    message('')
    try {
      if (phase === 'login') {
        const form = new FormData(e.currentTarget)
        const { error } = await db.auth.signInWithPassword({
          email: String(form.get('email')).trim(),
          password: String(form.get('password')),
        })
        if (error) throw Error('Email atau kata sandi belum cocok. Coba lagi.')
        await setup()
      } else if (phase === 'pair') await setup()
      else {
        const { error } = await db.auth.mfa.challengeAndVerify({ factorId: factor, code })
        if (error) {
          enter('')
          input.current?.focus()
          throw Error('Kode tidak cocok atau kedaluwarsa. Gunakan kode terbaru.')
        }
        const { data: allowed } = await db.rpc('portfolio_editor')
        if (!allowed) {
          await db.auth.signOut({ scope: 'local' })
          set('login')
          throw Error('Akun ini tidak memiliki akses editor.')
        }
        set('success')
        setTimeout(() => (backup ? done() : location.replace('/admin/dashboard')), 450)
      }
    } catch (err) {
      message(err.message || 'Koneksi terputus. Coba lagi.')
    } finally {
      work(false)
    }
  }
  async function cancel() {
    if (qr && factor) await db.auth.mfa.unenroll({ factorId: factor })
    if (backup) return done()
    await db.auth.signOut({ scope: 'local' })
    enter('')
    pair(null)
    message('')
    set('login')
  }
  return (
    <MotionConfig reducedMotion="user">
      <div className="login">
        <M.div layout className="loginCard">
          <div className="panelTop">
            <a href="/" className="mark">
              RAF<em>.</em>
            </a>
            <ShieldCheck size={22} />
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <M.form
              onSubmit={submit}
              key={phase}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              {phase === 'login' ? (
                <>
                  <div className="micro">STUDIO / 01</div>
                  <h1>Selamat datang.</h1>
                  <p>Masuk untuk mengelola portofolio.</p>
                  <label>
                    Email
                    <input type="email" required name="email" autoComplete="username" />
                  </label>
                  <label>
                    Kata sandi
                    <span className="pw">
                      <input
                        name="password"
                        type={visible ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                      />
                      <button type="button" aria-label="Lihat kata sandi" onClick={() => toggle(!visible)}>
                        {visible ? <EyeOff /> : <Eye />}
                      </button>
                    </span>
                  </label>
                </>
              ) : phase === 'otp' ? (
                <>
                  <div className="micro">STUDIO / 02</div>
                  <h1>{qr ? 'Pasangkan perangkat' : 'Verifikasi kode'}</h1>
                  {qr ? (
                    <>
                      <p>
                        Pindai QR ini dengan aplikasi Authenticator, lalu isi kode enam digit. Simpan QR dan
                        kunci secara privat.
                      </p>
                      <img className="qr" src={qr.qr_code} alt="QR Authenticator" />
                      <details>
                        <summary>Kunci manual</summary>
                        <code>{qr.secret}</code>
                      </details>
                    </>
                  ) : (
                    <p>Masukkan enam digit dari Authenticator.</p>
                  )}
                  {factors.length > 1 && (
                    <select
                      aria-label="Authenticator"
                      value={factor}
                      onChange={(e) => setFactor(e.target.value)}
                    >
                      {factors.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.friendly_name}
                        </option>
                      ))}
                    </select>
                  )}
                  <div className="otp">
                    {Array.from({ length: 6 }, (_, i) => (
                      <M.b
                        key={i}
                        initial={{ rotateX: 75, opacity: 0 }}
                        animate={{ rotateX: 0, opacity: 1 }}
                        transition={{ delay: 0.035 * i, duration: 0.21 }}
                        className={code.length === i ? 'cursor' : ''}
                      >
                        {code[i] || '·'}
                      </M.b>
                    ))}
                    <input
                      autoFocus
                      ref={input}
                      aria-label="Kode enam digit"
                      value={code}
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      pattern="[0-9]{6}"
                      required
                      onChange={(e) => enter(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    />
                  </div>
                  {!qr && (
                    <details>
                      <summary>Kehilangan perangkat?</summary>
                      <p>
                        Gunakan perangkat cadangan yang pernah dipasangkan. Jika tidak ada, pemilik proyek
                        perlu memulihkan faktor melalui Supabase Auth.
                      </p>
                    </details>
                  )}
                </>
              ) : phase === 'success' ? (
                <h1>
                  <Check /> Terverifikasi.
                </h1>
              ) : (
                <p>Siapkan aplikasi Authenticator cadangan pada perangkat lain.</p>
              )}
              {error && <p role="alert">{error}</p>}
              {phase !== 'success' && (
                <button className="primary" disabled={busy || (phase === 'otp' && code.length !== 6)}>
                  {phase === 'otp' ? 'Verifikasi' : 'Lanjutkan'}{' '}
                  {busy ? <LoaderCircle className="spin" /> : <ArrowRight size={17} />}
                </button>
              )}
              {phase !== 'login' && phase !== 'success' && (
                <button disabled={busy} className="sub" type="button" onClick={cancel}>
                  <ArrowLeft size={15} /> Kembali
                </button>
              )}
            </M.form>
          </AnimatePresence>
        </M.div>
      </div>
    </MotionConfig>
  )
}
