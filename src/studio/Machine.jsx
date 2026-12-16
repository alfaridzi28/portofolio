'use client'
import { useId, useRef, useState, useEffect, useLayoutEffect } from 'react'

export const ids = ['screen', 'keys', 'cpu', 'disk', 'wifi', 'board', 'shell']
function Still({ open, active, select, labels, art }) {
  const id = useId()
  return (
    <svg className="still" viewBox="0 0 540 480" aria-hidden="true">
      <defs>
        <linearGradient id={id + '-metal'}>
          <stop stopColor="#72838b" />
          <stop offset=".35" stopColor="#dce4e5" />
          <stop offset="1" stopColor="#65787e" />
        </linearGradient>
        <pattern id={id + '-keys'} width="23" height="15" patternUnits="userSpaceOnUse">
          <rect width="21" height="13" rx="3" fill="#14222a" />
        </pattern>
      </defs>
      {[6, 5, 4, 3, 2, 1, 0].map((i) => (
        <g
          key={i}
          onClick={() => open && select?.(ids[i])}
          style={{
            transform: 'translateY(' + (open ? [-95, -45, 10, 10, 10, 65, 120][i] : 0) + 'px)',
            opacity: open && active && active !== ids[i] ? 0.55 : 1,
          }}
        >
          <title>{labels?.[i]}</title>
          {i === 0 ? (
            <g transform="matrix(1 .09 -.06 1 135 22) translate(0 82)">
              <rect width="314" height="195" rx="12" fill="#0c1519" stroke="#8f999e" strokeWidth="3" />
              <rect x="9" y="10" width="296" height="171" rx="4" fill="#14262a" />
              {Array.from({ length: 19 }, (_, i) => (
                <path
                  key={i}
                  d={
                    'M10 ' +
                    (100 + i * 4) +
                    ' Q 130 ' +
                    (180 - i * 6) +
                    ' 180 ' +
                    (65 + i * 3) +
                    ' T 305 ' +
                    (15 + i * 7)
                  }
                  stroke="#9be2c8"
                  opacity=".43"
                  fill="none"
                />
              ))}
              <text x="32" y="86" fill="white" fontSize="52" fontWeight="800">
                {(art?.mark || 'RAF').slice(0, 5)}.
              </text>
            </g>
          ) : (
            <g transform="matrix(1 .09 -.66 .36 124 299)">
              {i === 1 && (
                <>
                  <rect width="315" height="161" rx="10" fill={'url(#' + id + '-metal)'} stroke="#ebffff" />
                  <rect x="13" y="8" width="288" height="91" fill={'url(#' + id + '-keys)'} />
                  <rect x="109" y="103" width="98" height="52" rx="6" fill="#85939b" />
                </>
              )}
              {i >= 2 && (
                <rect
                  x={[0, 0, 111, 213, 30, 4, 0][i]}
                  y="12"
                  rx="6"
                  width={[0, 0, 80, 84, 55, 305, 316][i]}
                  height={i > 4 ? 146 : 80}
                  stroke="#b0dbd2"
                  strokeWidth="3"
                  fill={
                    active === ids[i]
                      ? '#95e3c0'
                      : ['', '', '#539c90', '#273939', '#768d90', '#254645', '#536272'][i]
                  }
                />
              )}
            </g>
          )}
        </g>
      ))}
    </svg>
  )
}
export default function Machine({
  open = false,
  active,
  select,
  labels,
  available = ids,
  lightweight = false,
  art,
  showcase = false,
  badge,
  start,
  pause,
  rotationLabel,
  onFallback,
}) {
  const root = useRef(null),
    [ready, setReady] = useState(false),
    [fallback, setFallback] = useState(false),
    config = useRef({}),
    [pose, turn] = useState(0),
    drag = useRef(null),
    moved = useRef(false)
  useLayoutEffect(() => {
    config.current = { open, active, select, art, pose, showcase, moved }
  })
  useEffect(() => {
    if (lightweight || fallback || !root.current || matchMedia('(prefers-reduced-motion: reduce)').matches)
      return
    const el = root.current
    let stop,
      ended = false
    const fail = () => {
      if (!ended) {
        setFallback(true)
        onFallback?.(true)
      }
    }
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        watch.disconnect()
        import('./scene')
          .then(({ mount }) => {
            if (!ended) stop = mount(el, config, () => setReady(true), fail)
          })
          .catch(fail)
      },
      { rootMargin: '200px' },
    )
    watch.observe(el)
    return () => {
      ended = true
      watch.disconnect()
      stop?.()
    }
  }, [lightweight, fallback, onFallback])
  useEffect(() => {
    if (!showcase) return
    const id = requestAnimationFrame(() => turn(0))
    return () => cancelAnimationFrame(id)
  }, [showcase, active, open])
  const canTurn = showcase && !lightweight && !fallback && ready
  function rotate(value) {
    pause?.()
    turn(Math.max(-54, Math.min(96, Math.round(value))))
  }
  const controls = showcase
    ? {
        onPointerDown(e) {
          moved.current = false
          if (!canTurn || !e.isPrimary || e.button !== 0) return
          drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, pose }
        },
        onPointerMove(e) {
          const d = drag.current
          if (!d || d.id !== e.pointerId) return
          const delta = e.clientX - d.x
          if (!moved.current) {
            if (Math.abs(e.clientY - d.y) > Math.abs(delta) + 5) {
              drag.current = null
              return
            }
            if (Math.abs(delta) < 6) return
            e.currentTarget.setPointerCapture(e.pointerId)
            moved.current = true
          }
          rotate(d.pose + (delta * 170) / e.currentTarget.clientWidth)
        },
        onPointerUp() {
          drag.current = null
        },
        onPointerCancel() {
          drag.current = null
          moved.current = true
        },
        onClick() {
          if (!moved.current && !open) start?.()
        },
      }
    : {}
  return (
    <div
      className={'machine ' + (open ? 'opened' : '')}
      ref={root}
      data-pose={pose}
      data-caption={art?.caption}
      {...controls}
    >
      {canTurn && open && (
        <svg className="partLeader" key={active} aria-hidden="true">
          <path pathLength="1" />
          <g>
            <circle r="4" />
            <circle r="10" />
          </g>
          <g>
            <circle r="14" />
            <text dy="4" textAnchor="middle">
              {String(badge).padStart(2, '0')}
            </text>
          </g>
        </svg>
      )}
      {canTurn && (
        <input
          className="rotateAngle"
          type="range"
          min="-54"
          max="96"
          value={pose}
          aria-label={rotationLabel}
          onChange={(e) => rotate(+e.target.value)}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        />
      )}
      {(!ready || fallback || lightweight) && (
        <Still art={art} open={open} active={active} select={select} labels={labels} />
      )}
      {open &&
        !showcase &&
        ids.map((id, i) => (
          <button
            key={id + (fallback || lightweight ? '-flat' : '-3d')}
            data-part={id}
            hidden={!available.includes(id)}
            aria-label={labels[i]}
            aria-pressed={active === id}
            className="pin"
            data-flat={!ready || fallback || lightweight ? 'true' : 'false'}
            style={{
              left: [55, 64, 45, 74, 15, 56, 29][i] + '%',
              top: [23, 51, 68, 69, 63, 83, 89][i] + '%',
            }}
            onClick={() => select(id)}
          >
            {i + 1}
          </button>
        ))}
    </div>
  )
}
