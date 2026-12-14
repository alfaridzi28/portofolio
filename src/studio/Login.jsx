'use client'
import Image from 'next/image'
import { PasswordFields, readPassword } from './Password'
import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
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
  const [verified, verify] = useState(null)
  useEffect(() => {
    if (backup) return
    if (location.hash === '#undangan') {
      const timer = setTimeout(() => {
        history.replaceState(history.state, '', location.pathname)
        set('activate')
      }, 0)
      return () => clearTimeout(timer)
    }
  }, [backup])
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
      if (phase === 'activate') {
        const form = new FormData(e.currentTarget)
        const password = readPassword(form)
        let id = verified
        if (!id) {
          const token_hash = String(form.get('invite')).trim()
          const { data, error } = await db.auth.verifyOtp({ token_hash, type: 'invite' })
          if (error || !data.user) {
            throw Error('Undangan tidak valid atau sudah kedaluwarsa. Minta undangan baru.')
          }
          id = data.user.id
          verify(id)
        }
        const {
          data: { user },
        } = await db.auth.getUser()
        if (!user || user.id !== id) throw Error('Sesi aktivasi berubah. Buka kembali undangan.')
        const result = await db.auth.updateUser({ password })
        if (result.error) throw Error('Sandi belum tersimpan. Coba sandi berbeda pada layar ini.')
        verify(null)
        await setup()
      } else if (phase === 'login') {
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
        const { data: allowed, error: checkError } = await db.rpc('portfolio_editor')
        if (checkError) {
          enter('')
          throw Error('Akses belum dapat diperiksa. Periksa koneksi lalu gunakan kode baru.')
        }
        if (!allowed) {
          await db.auth.signOut({ scope: 'local' })
          pair(null)
          enter('')
          toggle(false)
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
    if (busy) return
    work(true)
    try {
      if (qr && factor) {
        const { error } = await db.auth.mfa.unenroll({ factorId: factor })
        if (error && backup) throw error
      }
      if (backup) return done()
      const { error } = await db.auth.signOut({ scope: 'local' })
      if (error) throw error
      verify(null)
      toggle(false)
      enter('')
      pair(null)
      message('')
      set('login')
    } catch {
      message('Sesi belum ditutup. Periksa jaringan dan coba lagi.')
    } finally {
      work(false)
    }
  }
  return (
    <MotionConfig reducedMotion="user">
      <div className="login">
        <M.div layout className="loginCard">
          <div className="panelTop">
            <Link href="/" prefetch={false} className="mark">
              RAF<em>.</em>
            </Link>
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
                      <button
                        type="button"
                        aria-label={visible ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                        aria-pressed={visible}
                        onClick={() => toggle(!visible)}
                      >
                        {visible ? <EyeOff /> : <Eye />}
                      </button>
                    </span>
                  </label>
                </>
              ) : phase === 'activate' ? (
                <>
                  <div className="micro">Studio / Undangan</div>
                  <h1>Aktifkan akun</h1>
                  <p>
                    Tentukan sandi Anda, lalu pasangkan Authenticator. Gunakan undangan dari email Anda
                    sendiri.
                  </p>
                  {!verified && (
                    <label>
                      Kode undangan
                      <input name="invite" type="password" required autoComplete="off" />
                    </label>
                  )}
                  <PasswordFields />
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
                      <Image
                        unoptimized
                        loading="eager"
                        width={182}
                        height={182}
                        className="qr"
                        src={qr.qr_code}
                        alt="QR Authenticator"
                      />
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
                      onChange={(e) => {
                        setFactor(e.target.value)
                        enter('')
                        message('')
                        input.current?.focus()
                      }}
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
                      onChange={(e) => {
                        message('')
                        enter(e.target.value.replace(/\D/g, '').slice(0, 6))
                      }}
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
              {phase === 'login' && (
                <button
                  type="button"
                  className="sub"
                  disabled={busy}
                  onClick={() => {
                    set('activate')
                    message('')
                  }}
                >
                  Aktivasi dengan undangan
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
