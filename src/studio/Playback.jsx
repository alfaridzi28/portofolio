'use client'
import { useState, useEffect } from 'react'
import {
  Play,
  Pause,
  RotateCcw,
  ArrowLeft,
  ArrowRight,
  X,
  Boxes,
  ArrowUpRight,
  MoveHorizontal,
} from 'lucide-react'
import Machine, { ids } from './Machine'

// A tour runs only after an explicit action. A hidden player always yields to reading.
export function useSequence(count, calm, blocked) {
  const [node, attach] = useState(null)
  const [index, set] = useState(0)
  const [playing, run] = useState(false)
  const [finished, finish] = useState(false)
  const alive = playing && !blocked && !calm
  function seek(next) {
    run(false)
    finish(false)
    set((next + count) % count)
  }
  function play(restart = false) {
    if (finished || restart === true) {
      set(0)
      finish(false)
    }
    run(!playing)
  }
  useEffect(() => {
    if (!playing) return
    function pause() {
      run(false)
    }
    if (!alive || document.hidden) {
      const stop = setTimeout(pause, 0)
      return () => clearTimeout(stop)
    }

    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) pause()
    })
    if (node) watch.observe(node)
    document.addEventListener('visibilitychange', pause)
    const timer = setTimeout(() => {
      if (index + 1 >= count) {
        run(false)
        finish(true)
      } else set(index + 1)
    }, 5200)
    return () => {
      clearTimeout(timer)
      watch.disconnect()
      document.removeEventListener('visibilitychange', pause)
    }
  }, [node, count, index, playing, alive])
  return { index, attach, node, playing: alive, finished, seek, play, pause: () => run(false) }
}
export function Transport({ player, items, word, label, close, calm }) {
  const { index, playing, finished, seek, play } = player
  const toggle = finished
    ? word('Putar ulang', 'Replay')
    : playing
      ? word('Jeda', 'Pause')
      : word('Putar', 'Play')
  const Icon = finished ? RotateCcw : playing ? Pause : Play
  return (
    <div className="transport" role="group" aria-label={word('Kontrol tur', 'Tour controls')}>
      {!calm && (
        <button className="runTour" aria-label={toggle} title={toggle} onClick={() => play()}>
          <Icon size={15} fill={finished ? 'none' : 'currentColor'} />
        </button>
      )}
      <button aria-label={word('Sebelumnya', 'Previous')} onClick={() => seek(index - 1)}>
        <ArrowLeft size={16} />
      </button>
      <div className="segments">
        {items.map((item, i) => (
          <button
            key={item.id}
            title={label(item)}
            aria-label={label(item)}
            aria-current={index === i ? 'step' : undefined}
            data-past={i < index || finished}
            onClick={() => seek(i)}
          >
            <i>{index === i && playing && <b />}</i>
          </button>
        ))}
      </div>
      <button aria-label={word('Berikutnya', 'Next')} onClick={() => seek(index + 1)}>
        <ArrowRight size={16} />
      </button>
      {close && (
        <button onClick={close} aria-label={word('Rakit kembali', 'Reassemble')}>
          <X size={16} />
        </button>
      )}
    </div>
  )
}
export default function Showcase({ d, s, t, calm, word, explore, role, blocked }) {
  const items = d.parts.filter((p) => ids.includes(p.id))
  const [open, show] = useState(false)
  const [flat, fallback] = useState(false)
  const { attach, node, ...player } = useSequence(items.length, calm, blocked)
  const part = open && items[player.index]
  const light = calm || s.effect === 'flat' || flat
  useEffect(() => {
    if (!open || !node) return
    if (matchMedia('(max-width:740px)').matches) {
      const rect = node.getBoundingClientRect()
      const bottom =
        node.closest('.site')?.querySelector('.bottom')?.getBoundingClientRect().top || window.innerHeight
      if (rect.bottom > bottom - 15 || rect.top < 68) {
        window.scrollBy({
          top: rect.top - Math.max(66, (bottom - rect.height + 60) / 2),
          behavior: calm ? 'instant' : 'smooth',
        })
      }
    }
  }, [open, node, calm])
  function start() {
    if (!items.length) return
    player.seek(0)
    show(true)
    if (!calm) player.play()
  }
  function close() {
    show(false)
    player.seek(0)
  }
  function pick(id) {
    const index = items.findIndex((p) => p.id === id)
    if (index >= 0) player.seek(index)
  }
  const caption = part ? t(part, 'label') : role
  return (
    <div className={'exhibit' + (part ? ' touring' : '')} ref={attach}>
      <div className="visual">
        <div className="orbits" aria-hidden>
          <i />
          <i />
        </div>
        <span className="modelTag micro">
          {part ? (
            String(player.index + 1).padStart(2, '0') + ' / ' + String(items.length).padStart(2, '0')
          ) : light ? null : (
            <>
              <MoveHorizontal size={15} />
              {t(s, 'turn') || word('Geser untuk memutar', 'Drag to rotate')}
            </>
          )}
        </span>
        <Machine
          showcase
          open={!!part}
          active={part?.id}
          select={pick}
          art={{ caption, mark: s.mark, title: part ? t(part, 'title') : '', focus: s.focus }}
          start={items.length ? start : undefined}
          lightweight={light}
          onFallback={fallback}
          pause={player.pause}
          badge={part ? player.index + 1 : 0}
          labels={ids.map((id) =>
            t(
              items.find((x) => x.id === id),
              'label',
            ),
          )}
          rotationLabel={word('Sudut laptop', 'Laptop angle')}
        />
      </div>
      {items.length > 0 && (
        <>
          <div className="showDock">
            {part ? (
              <Transport
                player={player}
                items={items}
                label={(p) => t(p, 'label')}
                word={word}
                calm={calm}
                close={close}
              />
            ) : (
              <button className="playTour" onClick={start}>
                <Play size={14} fill="currentColor" />
                {calm ? word('Lihat tur', 'View tour') : t(s, 'tour') || word('Mainkan tur', 'Play tour')}
              </button>
            )}
            {!part && (
              <button className="machineLink" onClick={() => explore()}>
                <Boxes size={16} />
                {t(s, 'explore') || word('Jelajahi keahlian', 'Explore skills')}
                <ArrowUpRight size={14} />
              </button>
            )}
          </div>
          {part && (
            <div className="tourCopy" aria-live="polite">
              <div key={part.id}>
                <div className="micro">{t(part, 'label')}</div>
                <h3>{t(part, 'title')}</h3>
                <p>{t(part, 'body')}</p>
              </div>
              <button
                className="sub"
                onClick={() => {
                  player.pause()
                  explore(part.id)
                }}
              >
                {t(s, 'techCta') || word('Lihat teknologi', 'See technologies')}
                <ArrowUpRight size={15} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
