'use client'
import { useState, useEffect } from 'react'
import { motion as M, AnimatePresence } from 'motion/react'
import {
  Check,
  FileText,
  Wrench,
  CircleCheck,
  CircleDashed,
  Bug,
  PanelsTopLeft,
  CodeXml,
} from 'lucide-react'

export default function Demo({ step, word, pause, calm, playing }) {
  const [live, setLive] = useState(false),
    [fixed, fix] = useState(false)
  const work = word('Karya', 'Work')
  const prd = step === 'prd',
    code = step === 'code',
    debug = step === 'debug'
  // Play both outcomes, or let the visitor take over with the switch.
  useEffect(() => {
    if (!playing) return
    const reset = setTimeout(() => {
      setLive(false)
      fix(false)
    }, 0)
    const demonstrate = setTimeout(() => {
      if (debug) fix(true)
      else setLive(true)
    }, 1900)
    const restore = step === 'test' ? setTimeout(() => setLive(false), 3900) : null
    return () => {
      clearTimeout(reset)
      clearTimeout(demonstrate)
      clearTimeout(restore)
    }
  }, [playing, step, debug])
  const broken = debug && !fixed
  const Icon = { prd: FileText, design: PanelsTopLeft, code: CodeXml, debug: Bug }[step] || CircleCheck
  const visible = debug ? broken : live
  return (
    <div className="demo">
      <div className="demoTitle">
        <Icon size={15} />
        {word('Simulasi menu Karya', 'Work menu simulation')}
      </div>
      <div className="miniWindow">
        <div className="windowBar" aria-hidden>
          <i />
          <i />
          <i />
          <span>portfolio / {step}</span>
          <div className="demoTrace" key={step + String(playing)}>
            {playing && <i />}
          </div>
        </div>
        <div className="demoStage" key={step}>
          {prd ? (
            <div className="spec">
              <span data-match={!live}>
                <CircleDashed size={16} />
                {word('Draf saja → menu tersembunyi', 'Drafts only → hide menu')}
              </span>
              <span data-match={live}>
                <CircleCheck size={16} />
                {word('Ada karya terbit → menu tampil', 'Published work → show menu')}
              </span>
            </div>
          ) : code ? (
            <code>
              <span>
                const <em>published</em> ={' '}
                <M.b
                  key={String(live)}
                  initial={calm ? false : { opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {live ? 1 : 0}
                </M.b>
              </span>
              <span>
                <em>if</em> (published &gt; 0) {'{'}
              </span>
              <span className={live ? 'lineOn' : ''}>
                {'  '}menu.add(&quot;{work}&quot;)
              </span>
              <span>{'}'}</span>
            </code>
          ) : (
            <div className="sampleNav">
              <M.span layout={!calm}>{word('Beranda', 'Home')}</M.span>
              <AnimatePresence initial={false}>
                {visible && (
                  <M.b
                    layout={!calm}
                    initial={calm ? false : { opacity: 0, scale: 0.6, y: 8 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.6 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                    className={broken ? 'broken' : ''}
                  >
                    {work}
                  </M.b>
                )}
              </AnimatePresence>
              <M.span layout={!calm}>{word('Profil', 'Profile')}</M.span>
            </div>
          )}
          {!prd && !code && (
            <span role="status" className="miniResult">
              {broken
                ? word('Menu muncul saat karya masih draf.', 'Draft shown in the menu.')
                : visible
                  ? word('1 karya terbit · menu tampil', '1 published · menu visible')
                  : word('0 karya terbit · menu tersembunyi', '0 published · menu hidden')}
            </span>
          )}
        </div>
      </div>
      <div className="demoAction">
        {debug ? (
          <button
            onClick={() => {
              pause()
              fix(!fixed)
              setLive(false)
            }}
          >
            {fixed ? <Check size={16} /> : <Wrench size={16} />}
            {fixed
              ? word('Ulangi simulasi', 'Replay simulation')
              : word('Perbaiki kondisi', 'Fix condition')}
          </button>
        ) : (
          <button
            role="switch"
            aria-checked={live}
            onClick={() => {
              pause()
              setLive(!live)
            }}
          >
            <i />
            {word('Terbitkan contoh', 'Publish example')}
          </button>
        )}
        <small>
          {debug
            ? fixed
              ? word('Sesuai', 'Passed')
              : word('Gagal', 'Failed')
            : live
              ? word('Terbit', 'Published')
              : word('Draf', 'Draft')}
        </small>
      </div>
    </div>
  )
}
