'use client'
import { createPortal } from 'react-dom'
import { useEffect, useRef, useState } from 'react'
import { ChartNoAxesColumn, X } from 'lucide-react'
const key = 'raf-stat-choice-1'
const areas = ['home', 'about', 'career', 'skills', 'ai', 'projects', 'education', 'contact']
const lifetime = 30 * 86400000
function privacy() {
  return navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true
}
function current() {
  try {
    const p = JSON.parse(localStorage.getItem(key))
    if (p && Date.now() < p.until && (p.no || typeof p.id === 'string')) return p
    localStorage.removeItem(key)
  } catch {}
  return null
}
export default function TrafficConsent({ active, word, hidden, host }) {
  const [manual, manually] = useState(false),
    [choice, setChoice] = useState(null),
    [open, setOpen] = useState(false),
    [named, setNamed] = useState(false),
    [blocked, block] = useState(false)
  const visit = useRef(null)
  useEffect(() => {
    function init() {
      const p = current()
      block(privacy())
      setChoice(privacy() ? null : p)
      manually(false)
      setOpen(!p && !privacy())
      setNamed(false)
      visit.current = null
    }
    function sync(e) {
      if (!e.key || e.key === key) {
        clearTimeout(timer)
        init()
      }
    }
    const timer = setTimeout(init, 30)
    window.addEventListener('storage', sync)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('storage', sync)
    }
  }, [])
  function decide(allow, nickname) {
    const p = { until: Date.now() + lifetime, ...(allow ? { id: crypto.randomUUID() } : { no: true }) }
    try {
      localStorage.setItem(key, JSON.stringify(p))
    } catch {}
    visit.current = null
    setChoice({ ...p, nickname })
    setOpen(false)
    setNamed(false)
  }
  useEffect(() => {
    if (!choice?.id || blocked) return
    let expiry
    function check() {
      const remaining = choice.until - Date.now()
      if (remaining > 0) {
        // Browser timeouts use signed 32-bit milliseconds. A 30-day delay would overflow.
        expiry = setTimeout(check, Math.min(remaining, 86400000))
        return
      }
      visit.current = null
      setChoice(null)
      setOpen(true)
      current()
    }
    expiry = setTimeout(check, 0)
    return () => clearTimeout(expiry)
  }, [choice, blocked])
  useEffect(() => {
    if (!choice?.id || blocked || hidden) return
    function record() {
      if (document.hidden || !navigator.onLine || privacy() || Date.now() >= choice.until) return
      const area = areas.includes(active) ? active : 'other'
      if (!visit.current) visit.current = { id: crypto.randomUUID(), step: 0, previous: null }
      const v = visit.current
      if (v.previous === area || v.step >= 25) return
      const nickname = v.step === 0 ? choice.nickname || null : null
      const payload = {
        visitor: choice.id,
        visit: v.id,
        step: v.step,
        area,
        device: innerWidth < 800 ? 'small' : 'large',
        source: !document.referrer
          ? 'direct'
          : new URL(document.referrer).origin === location.origin
            ? 'internal'
            : 'external',
        consent: true,
        named: !!nickname,
        nickname,
      }
      v.previous = area
      v.step++
      fetch(process.env.NEXT_PUBLIC_SUPABASE_URL + '/rest/v1/portfolio_events', {
        method: 'POST',
        headers: {
          apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify(payload),
        cache: 'no-store',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        keepalive: true,
      }).catch(() => {})
    }
    let timer
    function schedule() {
      clearTimeout(timer)
      if (!document.hidden) timer = setTimeout(record, 700)
    }
    schedule()
    document.addEventListener('visibilitychange', schedule)
    window.addEventListener('online', schedule)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', schedule)
      window.removeEventListener('online', schedule)
    }
  }, [choice, active, blocked, hidden])
  return (
    <>
      <button
        onClick={() => {
          manually(true)
          setOpen(true)
        }}
      >
        <ChartNoAxesColumn size={15} />
        {word('Privasi statistik', 'Analytics privacy')}
      </button>
      {open &&
        (!manual || !hidden) &&
        (manual || host) &&
        createPortal(
          <form
            className="visitChoice"
            aria-label={word('Izin statistik', 'Analytics permission')}
            onSubmit={(e) => {
              e.preventDefault()
              if (!blocked)
                decide(true, named ? String(new FormData(e.currentTarget).get('name')).trim() : null)
            }}
          >
            <div className="panelTop">
              <strong>{word('Boleh saya menghitung kunjungan ini?', 'May I count your visit?')}</strong>
              <button
                type="button"
                aria-label={word('Tutup', 'Close')}
                onClick={() => {
                  setOpen(false)
                  setNamed(false)
                }}
              >
                <X size={17} />
              </button>
            </div>
            <p>
              {blocked
                ? word(
                    'Sinyal privasi aktif. Statistik dinonaktifkan.',
                    'Privacy signal detected. Analytics is off.',
                  )
                : word(
                    'Dengan izin Anda, saya menyimpan ID acak di browser dan mencatat bagian yang dibaca, kategori layar dan asal kunjungan selama 30 hari. Hanya saya yang melihat laporan. Ubah pilihan di bawah halaman.',
                    'With permission, I store a random browser ID and record sections viewed, screen and referral categories for 30 days. Only I see the report. Change this in the footer.',
                  )}
            </p>
            {!blocked && (
              <>
                {choice?.id && (
                  <small>
                    {word(
                      'Pencatatan aktif. Menolak akan menghentikan pencatatan berikutnya.',
                      'Enabled. Declining stops future tracking.',
                    )}
                  </small>
                )}
                <label>
                  <input type="checkbox" checked={named} onChange={(e) => setNamed(e.target.checked)} />
                  {word(
                    'Sertakan nama panggilan untuk kunjungan ini saja',
                    'Share my nickname for this visit only',
                  )}
                </label>
                {named && (
                  <input
                    type="text"
                    autoComplete="off"
                    required
                    name="name"
                    maxLength={40}
                    pattern=".*\S.*"
                    aria-label={word('Nama panggilan', 'Nickname')}
                    placeholder={word('Nama panggilan', 'Nickname')}
                  />
                )}
                <div className="visitBtns">
                  <button type="button" onClick={() => decide(false)}>
                    {word('Tolak', 'Decline')}
                  </button>
                  <button type="submit">{word('Izinkan', 'Allow')}</button>
                </div>
              </>
            )}
          </form>,
          manual ? host?.closest('.site') || document.body : host,
        )}
    </>
  )
}
