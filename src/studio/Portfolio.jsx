'use client'
import TrafficConsent from './TrafficConsent'
import Image from 'next/image'
import {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  useSyncExternalStore,
  useMemo,
  useCallback,
  createContext,
  useContext,
} from 'react'
import { useTheme } from 'next-themes'
import { motion as M, AnimatePresence, MotionConfig, useScroll } from 'motion/react'
import {
  Play,
  Pause,
  ArrowUpRight,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Check,
  Copy,
  Sun,
  Moon,
  Search,
  House,
  Layers,
  BriefcaseBusiness,
  Cpu,
  Mail,
  UserRound,
  X,
  Ellipsis,
  GraduationCap,
  Sparkles,
  Plus,
  Minus,
  Maximize2,
  RotateCcw,
  Globe,
  Download,
  PanelTop,
} from 'lucide-react'
import Showcase, { Transport, useSequence } from './Playback'
import Demo from './Demo'
import './interactions.css'
import Machine, { ids } from './Machine'
import { show, link, split } from './model'
const motionSetting = '(prefers-reduced-motion: reduce)'
function subscribeMotion(update) {
  const preference = window.matchMedia(motionSetting)
  preference.addEventListener('change', update)
  return () => preference.removeEventListener('change', update)
}
const Text = createContext({})
const useText = () => useContext(Text)
const icons = {
  home: House,
  projects: Layers,
  career: BriefcaseBusiness,
  skills: Cpu,
  contact: Mail,
  about: UserRound,
  ai: Sparkles,
  education: GraduationCap,
  more: Ellipsis,
}
const ease = { type: 'spring', stiffness: 360, damping: 34 }
function Rolling({ value }) {
  const { calm } = useText()
  return (
    <M.span aria-label={String(value)} initial={false} className="roll">
      {String(value)
        .split('')
        .map((n, i) => (
          <span key={i}>
            <M.span
              aria-hidden
              initial={{ y: calm ? 0 : '0%' }}
              whileInView={{ y: '-' + Number(n) * 10 + '%' }}
              viewport={{ once: true }}
              transition={{ duration: calm ? 0 : 0.65 }}
            >
              {Array.from({ length: 10 }, (_, i) => (
                <b key={i}>{i}</b>
              ))}
            </M.span>
          </span>
        ))}
    </M.span>
  )
}
function years(jobs) {
  let till = 0,
    total = 0
  for (const j of jobs.slice().sort((a, b) => String(a.start).localeCompare(String(b.start)))) {
    const start = Date.parse(j.start),
      end = j.end ? Date.parse(j.end) + 86400000 : Date.now()
    if (!isFinite(start + end)) continue
    total += Math.max(0, Math.min(end, Date.now()) - Math.max(start, till))
    till = Math.max(till, end)
  }
  return Math.floor(total / 31557600000)
}
function Hero({ go, modal, explore, blocked }) {
  const { s, t, d, calm, word } = useText(),
    roles = split(t(s, 'roles')),
    [index, change] = useState(0)
  const role = roles[index % roles.length] || s.job
  const name = s.fullName || 'Rifqi',
    at = name.toLowerCase().indexOf((s.focus || 'Rifqi').toLowerCase()),
    focus = at < 0 ? name : s.focus || 'Rifqi'
  const [hover, move] = useState(-1)
  const title = useRef(null)
  useEffect(() => {
    if (
      calm ||
      window.matchMedia('(max-width:740px)').matches ||
      d.sections[d.sections.findIndex((x) => x.id === 'home') + 1]?.id !== 'about' ||
      !link(s.avatar)
    )
      return
    let done = false,
      ctx
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      .then(([{ gsap }, { ScrollTrigger }]) => {
        if (done || !title.current) return
        gsap.registerPlugin(ScrollTrigger)
        ctx = gsap.context(() => {
          const focusEl = title.current.querySelector('strong')
          const portrait = new URL(s.avatar, location.origin).href
          if (link(s.avatar))
            gsap.set(focusEl, {
              backgroundImage: 'linear-gradient(#08191955,#08191955),url("' + portrait + '")',
              backgroundSize: 'cover',
              backgroundPosition: '50% 40%',
              backgroundClip: 'text',
              webkitBackgroundClip: 'text',
              color: 'var(--ink)',
            })
          gsap.to(focusEl, {
            color: 'transparent',
            scrollTrigger: {
              trigger: title.current.closest('section'),
              start: 'top -5%',
              end: 'top -22%',
              scrub: true,
            },
          })
          gsap.to(title.current, {
            scale: 2.5,
            opacity: 0,
            transformOrigin: '40% 50%',
            ease: 'none',
            scrollTrigger: {
              trigger: title.current.closest('section'),
              start: 'top -16%',
              end: 'bottom 23%',
              scrub: true,
            },
          })
        })
      })
      .catch(() => ctx?.revert())
    return () => {
      done = true
      ctx?.revert()
    }
  }, [calm, s.avatar, d.sections])
  return (
    <div className="heroGrid">
      <div className="intro">
        <p className="micro signal">
          <i />
          {s.job}
        </p>
        <h1 aria-label={name} ref={title}>
          {at > 0 && <span>{name.slice(0, at)}</span>}
          <strong aria-hidden onPointerLeave={() => move(-1)}>
            {[...focus].map((ch, i) => (
              <M.b
                key={i}
                style={{ '--letter': i }}
                onPointerMove={(e) => {
                  if (!calm && e.pointerType === 'mouse') move(i)
                }}
                animate={{
                  y: hover === i ? -4 : 0,
                  x: hover < 0 ? 0 : hover === i + 1 ? 1.8 : hover === i - 1 ? -1.8 : 0,
                  scale: hover === i ? 1.035 : 1,
                  fontWeight: hover === i ? 820 : 670,
                }}
                transition={ease}
              >
                {ch}
              </M.b>
            ))}
            <em>.</em>
          </strong>
          {at >= 0 && <span>{name.slice(at + focus.length)}</span>}
        </h1>
        <button
          className="flap"
          onClick={() => change(index + 1)}
          aria-label={role + ' · ' + word('Ganti peran', 'Switch role')}
        >
          <span key={role}>
            {[...role.toUpperCase()].map((ch, i) => (
              <b key={i} style={{ animationDelay: i * 21 + 'ms' }}>
                {ch}
              </b>
            ))}
          </span>
          <RotateCcw size={14} />
        </button>
        <p className="lead">{t(s, 'intro')}</p>
        <div className="actions">
          <button
            className="primary"
            onClick={() => go(d.sections.find((x) => x.id === 'career')?.id || d.sections[1]?.id || 'home')}
          >
            {t(s, 'cta')} <ArrowDown size={17} />
          </button>
          <button className="sub" onClick={() => modal({ type: 'quick' })}>
            {t(s, 'quick')} <ArrowUpRight size={15} />
          </button>
        </div>
      </div>
      <Showcase {...{ d, s, t, calm, word, explore, role, blocked }} />
      <div className="heroFoot">
        <div className="tech">
          {split(s.languages).map((x) => (
            <span key={x}>{x}</span>
          ))}
        </div>
        {d.sections.some((z) => z.id === 'contact') && (
          <a href="#contact" className="micro">
            {t(s, 'talk')} ↗
          </a>
        )}
      </div>
    </div>
  )
}
function Job({ j, brief = false, modal }) {
  const { t, fmt, word, d } = useText()
  return (
    <>
      <div className="micro">
        {fmt(j.start)} — {j.end ? fmt(j.end) : word('Sekarang', 'Present')}
      </div>
      <h3>{j.title}</h3>
      <strong>{t(j, 'role')}</strong>
      {brief ? (
        <p>{t(j, 'body').split('\n')[0]}</p>
      ) : (
        <ul>
          {t(j, 'body')
            .split('\n')
            .map((x, i) => (
              <li key={i}>{x}</li>
            ))}
        </ul>
      )}
      {modal ? (
        <div className="tags">
          {split(j.tags).map((tag, i) => {
            const skill = d.skills.find((x) => x.title.toLowerCase() === tag.toLowerCase())
            return skill ? (
              <button key={i} className="jobTech" onClick={() => modal({ type: 'skill', x: skill })}>
                {tag}
                <ArrowUpRight size={11} />
              </button>
            ) : (
              <span key={i}>{tag}</span>
            )
          })}
        </div>
      ) : (
        <Tags items={split(j.tags)} />
      )}
    </>
  )
}
function Tags({ items }) {
  return (
    <div className="tags">
      {items.map((x, i) => (
        <span key={i}>{x}</span>
      ))}
    </div>
  )
}
function Career({ modal }) {
  const { d, word, calm, s, t } = useText(),
    [idx, set] = useState(0),
    [list, toggle] = useState(false),
    jobs = d.jobs,
    j = jobs[idx] || jobs[0]
  if (!j) return null
  return (
    <>
      <button className="sub toggle" onClick={() => toggle(!list)}>
        <Layers size={16} />
        {list
          ? t(s, 'cardsView') || word('Tumpukan kartu', 'Card view')
          : t(s, 'listView') || word('Lihat daftar', 'List view')}
      </button>
      {list ? (
        <div className="stack">
          {jobs.map((x) => (
            <article key={x.id}>
              <Job j={x} modal={modal} />
            </article>
          ))}
        </div>
      ) : (
        <div className="careerGrid">
          <div className="timeline">
            {jobs.map((x, i) => (
              <button key={x.id} aria-pressed={j === x} onClick={() => set(i)}>
                <span>{x.title}</span>
                <small>
                  {x.start?.slice(0, 4)} — {x.end?.slice(0, 4) || word('sekarang', 'now')}
                </small>
              </button>
            ))}
          </div>
          <div className="deck">
            <M.article
              key={j.id}
              className="card"
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.12}
              onDragEnd={(_, p) => {
                if (Math.abs(p.offset.x) > 50)
                  set((idx + (p.offset.x < 0 ? 1 : -1) + jobs.length) % jobs.length)
              }}
              initial={
                calm ? false : { opacity: 0.5, rotate: -4, rotateY: -12, scale: 0.95, x: 34, y: -18 }
              }
              animate={{ opacity: 1, rotate: 0, rotateY: 0, scale: 1, x: 0, y: 0 }}
              transition={ease}
            >
              <div className="jobIndex" aria-hidden="true">
                {jobs.map((job, i) => (
                  <i key={job.id} data-active={idx === i} />
                ))}
              </div>
              <Job j={j} brief modal={modal} />
              <button className="sub" onClick={() => modal({ type: 'job', j })}>
                {t(s, 'readMore') || word('Baca selengkapnya', 'Read more')}
                <Plus size={17} />
              </button>
            </M.article>
          </div>
        </div>
      )}
    </>
  )
}
function Skills({ modal, exploreCount }) {
  const { d, s, t, word, calm } = useText()
  const [focus, select] = useState('cpu'),
    [open, toggle] = useState(false),
    [filter, group] = useState('')
  const [fromModel, pointed] = useState(true),
    model = useRef(null)
  useEffect(() => {
    if (!exploreCount || !model.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (exploreCount.id) select(exploreCount.id)
          pointed(true)
          toggle(true)
          observer.disconnect()
        }
      },
      { threshold: 0.35 },
    )
    observer.observe(model.current)
    return () => observer.disconnect()
  }, [exploreCount])
  const part = d.parts.find((x) => x.id === focus) || d.parts[0]
  const tools = d.skills.filter((x) => !filter || x.category === filter)
  return (
    <>
      {part && (
        <div className="split">
          <div ref={model} className="machineWrap">
            <Machine
              open={open}
              active={part?.id}
              lightweight={calm || s.effect === 'flat'}
              select={(id) => {
                if (d.parts.some((x) => x.id === id)) {
                  if (window.matchMedia('(max-width:740px)').matches) {
                    requestAnimationFrame(() => {
                      const container = model.current
                      const panel = container?.nextElementSibling?.querySelector('.picked')
                      if (!panel) return
                      const nav = container.closest('.site')?.querySelector('nav.bottom')
                      const bottom = nav?.getBoundingClientRect().top || window.innerHeight
                      const rect = panel.getBoundingClientRect()
                      const delta = Math.min(rect.bottom - bottom + 16, rect.top - 78)
                      // Keep the component and description together, leaving room for the detached tab bar.
                      if (delta > 0) window.scrollBy({ top: Math.ceil(delta), behavior: 'instant' })
                    })
                  }
                  pointed(true)
                  select(id)
                }
              }}
              available={d.parts.map((x) => x.id)}
              labels={ids.map(
                (id) =>
                  t(
                    d.parts.find((x) => x.id === id),
                    'label',
                  ) || id,
              )}
            />
            <button
              className="machineLink"
              onClick={() => {
                pointed(true)
                toggle(!open)
              }}
            >
              {open ? <Minus size={15} /> : <Maximize2 size={15} />}
              {open
                ? t(s, 'assemble') || word('Rakit kembali', 'Reassemble')
                : t(s, 'explode') || word('Bongkar laptop', 'Explode laptop')}
            </button>
          </div>
          <div className="parts">
            {open && fromModel && (
              <div className="picked" aria-live="polite" key={part.id}>
                <span className="micro">{t(part, 'label')}</span>
                <h3>{t(part, 'title')}</h3>
                <p>{t(part, 'body')}</p>
                <Tags items={split(part.tags)} />
              </div>
            )}
            {d.parts.map((p) => (
              <div key={p.id} className={open && p === part ? 'chosen' : ''}>
                <button
                  aria-expanded={open && p === part}
                  onClick={() => {
                    pointed(false)
                    select(p.id)
                    toggle(!open || part !== p || (fromModel && matchMedia('(max-width:740px)').matches))
                  }}
                >
                  <small>0{ids.indexOf(p.id) + 1}</small>
                  {t(p, 'title')}
                  <ChevronDown size={16} />
                </button>
                <AnimatePresence initial={false}>
                  {open && p === part && (
                    <M.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="part"
                    >
                      <p>{t(p, 'body')}</p>
                      <Tags items={split(p.tags)} />
                    </M.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="filter">
        {['', ...new Set(d.skills.map((x) => x.category).filter(Boolean))].map((x) => (
          <button key={x} aria-pressed={filter === x} onClick={() => group(x)}>
            {x || word('Semua', 'All')}
          </button>
        ))}
      </div>
      <div className="toolGrid">
        {tools.map((x) => (
          <M.button layout={!calm} transition={ease} key={x.id} onClick={() => modal({ type: 'skill', x })}>
            {link(x.icon) && <Image unoptimized width="22" height="22" src={x.icon} alt="" />}
            {x.title}
            <ArrowUpRight size={15} />
          </M.button>
        ))}
      </div>
    </>
  )
}
function AI({ blocked }) {
  const { d, t, s, word, calm } = useText(),
    [tool, set] = useState(0),
    { attach, node, ...player } = useSequence(d.steps.length, calm, blocked),
    { index: step, seek: choose } = player,
    a = d.ai[tool] || d.ai[0],
    p = d.steps[step] || d.steps[0]
  if (!a) return null
  function demonstrate() {
    if (calm) choose(0)
    else player.play(!player.playing)
    if (!player.playing && node && node.getBoundingClientRect().bottom > window.innerHeight - 85)
      node.scrollIntoView({ block: 'center', behavior: calm ? 'instant' : 'smooth' })
  }
  return (
    <div className="ai" data-tool={a.id}>
      <div>
        <p className="lead">{t(s, 'aiIntro')}</p>
        <div className="switch">
          {d.ai.map((x, i) => (
            <button
              aria-pressed={a === x}
              key={x.id}
              onClick={() => {
                const target = d.steps.findIndex(
                  (stage) => stage.id === (x.id === 'gemini' ? 'test' : 'code'),
                )
                if (target >= 0) choose(target)
                else player.pause()
                set(i)
              }}
            >
              {x === a && <M.span layoutId="ai-indicator" transition={ease} />}
              <b>{x.title}</b>
            </button>
          ))}
        </div>
        <M.div
          className="aiIntro"
          key={a.id}
          initial={calm ? false : { opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.26 }}
        >
          {a.sample && <span className="micro">{word('Simulasi', 'Simulation')}</span>}
          <h3>{t(a, 'heading')}</h3>
          <p>{t(a, 'body')}</p>
        </M.div>
        {p && (
          <button className="demoLaunch" onClick={demonstrate}>
            {player.playing ? <Pause size={15} /> : <Play size={15} fill="currentColor" />}
            {calm
              ? word('Coba simulasi', 'Try the demo')
              : player.playing
                ? word('Jeda simulasi', 'Pause demo')
                : player.finished
                  ? word('Putar ulang', 'Replay')
                  : word('Mainkan simulasi', 'Play demo')}
            <span aria-hidden>
              {[0, 1, 2, 3, 4].map((i) => (
                <i key={i} style={{ animationDelay: -i * 0.21 + 's' }} />
              ))}
            </span>
          </button>
        )}
      </div>
      <div className="terminal" ref={attach} data-playing={player.playing}>
        <div className="tabs">
          {d.steps.map((x, i) => (
            <button key={x.id} aria-pressed={x === p} onClick={() => choose(i)}>
              {t(x, 'title')}
              {x === p && <M.span layoutId="step" transition={ease} />}
            </button>
          ))}
        </div>
        {p && (
          <>
            <Demo
              key={a.id}
              step={p.id}
              word={word}
              pause={player.pause}
              playing={player.playing}
              calm={calm}
            />
            <Transport player={player} items={d.steps} word={word} label={(x) => t(x)} calm={calm} />
            <div className="stepCopy" key={p.id + a.id} aria-live="polite">
              <span className="micro">
                {step + 1} / {d.steps.length} · {t(p, 'title')}
              </span>
              <p>
                {t(
                  d.blocks.find((x) => x.tool === a.id && x.step === p.id),
                  'body',
                ) || t(p, 'body')}
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
function Work({ modal }) {
  const { t, d, word, calm, s } = useText(),
    [i, set] = useState(0),
    x = d.projects[i] || d.projects[0]
  if (!x) return null
  return (
    <div className="split">
      <M.div
        key={x.id}
        className="art"
        layoutId={'work' + x.id}
        initial={calm ? false : { opacity: 0, rotateY: 15 }}
        animate={{ opacity: 1, rotateY: 0 }}
      >
        {link(x.cover) ? (
          <Image unoptimized width={960} height={580} alt={t(x, 'alt')} src={x.cover} />
        ) : (
          <PanelTop size={80} />
        )}
        {link(x.phone) && (
          <Image
            unoptimized
            width={360}
            height={780}
            className="phoneView"
            src={x.phone}
            alt={t(x, 'alt')}
          />
        )}
      </M.div>
      <div>
        <span className="micro">
          {i + 1} / {d.projects.length}
        </span>
        <M.h3 layoutId={'title' + x.id}>{t(x, 'title')}</M.h3>
        <p>{t(x, 'body')}</p>
        <Tags items={split(x.tags)} />
        <div className="actions">
          <button className="primary" onClick={() => modal({ type: 'work', x })}>
            {t(s, 'study') || word('Baca studi kasus', 'Case study')}
            <ArrowUpRight size={17} />
          </button>
          {d.projects.length > 1 && (
            <>
              <button
                aria-label="Previous"
                onClick={() => set((i + d.projects.length - 1) % d.projects.length)}
              >
                <ArrowLeft />
              </button>
              <button aria-label="Next" onClick={() => set((i + 1) % d.projects.length)}>
                <ArrowRight />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function Contact() {
  const { d, s, t, word } = useText(),
    [copied, set] = useState(false),
    [open, toggle] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(s.email)
      set(true)
      setTimeout(() => set(false), 2400)
    } catch {
      window.location.assign('mailto:' + s.email)
    }
  }
  return (
    <div className="contact">
      <h3>{t(s, 'contact')}</h3>
      <M.button layout onClick={() => toggle(!open)} aria-expanded={open} className="primary">
        {t(s, 'talk')} {open ? <Minus size={18} /> : <Plus size={18} />}
      </M.button>
      <AnimatePresence>
        {open && (
          <M.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="actions"
          >
            {s.email && (
              <>
                <a href={'mailto:' + s.email}>{s.email}</a>
                <button aria-label={word('Salin email', 'Copy email')} onClick={copy}>
                  {copied ? <Check /> : <Copy />}
                </button>
              </>
            )}
            {d.links
              .filter((x) => link(x.url))
              .map((x) => (
                <a key={x.id} href={link(x.url)} target="_blank" rel="noreferrer">
                  {x.title} ↗
                </a>
              ))}
          </M.div>
        )}
      </AnimatePresence>
    </div>
  )
}
function Education() {
  const { d, t } = useText()
  return (
    <div className="stack">
      {d.edu.map((x) => (
        <article key={x.id}>
          <span className="micro">
            {x.start} — {x.end || '…'}
          </span>
          <h3>{t(x, 'role')}</h3>
          <p>{t(x, 'title')}</p>
          <p>{t(x, 'body')}</p>
        </article>
      ))}
    </div>
  )
}
function About() {
  const { d, t, s, calm } = useText()
  return (
    <>
      <div className="split about">
        <div>
          {link(s.avatar) ? (
            <M.img
              className="portrait"
              initial={calm ? false : { clipPath: 'inset(0 0 100% 0)' }}
              whileInView={{ clipPath: 'inset(0 0 0% 0)' }}
              viewport={{ once: true }}
              src={s.avatar}
              alt={s.fullName}
            />
          ) : (
            <M.h3
              initial={false}
              whileInView={calm ? undefined : { opacity: [0.35, 1] }}
              viewport={{ once: true }}
            >
              {t(s, 'headline')}
            </M.h3>
          )}
        </div>
        <div>
          <p className="lead">{t(s, 'about')}</p>
          <p>{t(s, 'bio')}</p>
        </div>
      </div>
      <div className="stats">
        {d.stats.map((x) => {
          const n =
            { years: years(d.jobs), tools: d.skills.length, work: d.projects.length }[x.id] ?? +x.value
          return (
            n > 0 && (
              <article key={x.id}>
                <strong>
                  <Rolling value={n} />
                </strong>
                {t(x, 'title')}
              </article>
            )
          )
        })}
      </div>
    </>
  )
}
function Blocks({ id }) {
  const { d, t } = useText()
  return d.blocks
    .filter((b) => b.section === id && !b.tool)
    .map((b) => (
      <article key={b.id} className="blockText">
        <h3>{t(b, 'title')}</h3>
        <p>{t(b, 'body')}</p>
        {link(b.image) && (
          <Image unoptimized width={960} height={600} loading="lazy" src={b.image} alt={t(b, 'alt')} />
        )}
        {link(b.url) && <a href={b.url}>{t(b, 'label') || b.url} ↗</a>}
      </article>
    ))
}
function Panel({ state, close, go, modal }) {
  const { d, s, word, t, calm } = useText(),
    { type, x, j } = state,
    ref = useRef(null),
    [query, search] = useState('')
  // One native dialog owns focus for the entire drill-down. Only its contents change.
  useLayoutEffect(() => {
    const node = ref.current
    node.showModal()
    return () => node.close()
  }, [])
  useLayoutEffect(() => {
    const panel = ref.current.querySelector('.panel')
    panel.scrollTop = 0
    const action = panel.querySelector('input[type=search]') || panel.querySelector('.panelTop button')
    action?.focus({ preventScroll: true })
  }, [state])
  const found = type === 'search' || type === 'more'
  const relates = type === 'skill' ? d.parts.filter((p) => split(p.tags).includes(x.title)) : []
  return (
    <dialog
      ref={ref}
      aria-label={type}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <M.div
        key={type + (x?.id || j?.id || '')}
        className="panel"
        initial={calm ? false : { opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        exit={calm ? undefined : { opacity: 0, y: 16 }}
      >
        <div className="panelTop">
          <span className="micro">
            {s.mark} / {found ? t(s, 'search') : s.fullName}
          </span>
          <button aria-label={word('Tutup', 'Close')} onClick={close}>
            <X />
          </button>
        </div>
        {found && (
          <>
            <input
              type="search"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === 'ArrowDown') {
                  e.preventDefault()
                  const first = ref.current?.querySelector('.choices button')
                  if (e.key === 'Enter') first?.click()
                  else first?.focus()
                }
              }}
              placeholder={t(s, 'search')}
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <div
              className="choices"
              onKeyDown={(e) => {
                if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return
                e.preventDefault()
                const next =
                  e.key === 'ArrowDown' ? e.target.nextElementSibling : e.target.previousElementSibling
                if (next?.tagName === 'BUTTON') next.focus()
                else ref.current?.querySelector('input')?.focus()
              }}
            >
              {[
                ...d.sections.map((z) => [t(z, 'label'), () => go(z.id)]),
                ...d.projects.map((z) => [t(z, 'title'), () => modal({ type: 'work', x: z })]),
                ...d.jobs.map((j) => [j.title, () => modal({ type: 'job', j })]),
                ...d.skills.map((x) => [x.title, () => modal({ type: 'skill', x })]),
                [t(s, 'quick'), () => modal({ type: 'quick' })],
                [
                  word('Ganti tema', 'Change theme'),
                  () => {
                    document.getElementById('theme')?.click()
                    close()
                  },
                ],
                [
                  word('Ganti bahasa', 'Change language'),
                  () => {
                    document.getElementById('language')?.click()
                    close()
                  },
                ],
                ...(s.email
                  ? [
                      [
                        s.email,
                        () => {
                          window.location.assign('mailto:' + s.email)
                        },
                      ],
                    ]
                  : []),
              ]
                .filter(([label]) => label.toLowerCase().includes(query.toLowerCase()))
                .map(([label, fn], i) => (
                  <button key={i} onClick={fn}>
                    {label}
                    <ArrowUpRight size={17} />
                  </button>
                ))}
              <p className="empty">{t(s, 'empty')}</p>
            </div>
          </>
        )}
        {type === 'job' && <Job j={j} />}
        {type === 'quick' && (
          <div className="brief">
            <h2>{s.fullName}</h2>
            <p>{t(s, 'about')}</p>
            <div className="actions">
              {s.email && <a href={'mailto:' + s.email}>{s.email}</a>}
              {link(s.cv) && (
                <a href={s.cv} target="_blank" rel="noreferrer">
                  CV <Download size={14} />
                </a>
              )}
            </div>
            {d.jobs.map((j) => (
              <article key={j.id}>
                <Job j={j} />
              </article>
            ))}
            <Tags items={d.skills.map((z) => z.title)} />
            {d.ai.length > 0 && <p>{t(s, 'aiIntro')}</p>}
            {d.projects.map((z) => (
              <button className="sub" key={z.id} onClick={() => modal({ type: 'work', x: z })}>
                {t(z, 'title')} ↗
              </button>
            ))}
            <Education />
          </div>
        )}
        {type === 'skill' && (
          <>
            <span className="micro">{x.category}</span>
            <h2>{x.title}</h2>
            <p>{t(x, 'body')}</p>
            {relates.map((p) => (
              <article key={p.id}>
                <h3>{t(p, 'title')}</h3>
                <p>{t(p, 'body')}</p>
              </article>
            ))}
            {d.jobs
              .filter((z) => split(z.tags).includes(x.title))
              .map((z) => (
                <button key={z.id} className="sub" onClick={() => modal({ type: 'job', j: z })}>
                  {z.title} ↗
                </button>
              ))}
            {d.projects
              .filter((z) => split(z.tags).includes(x.title))
              .map((z) => (
                <button key={z.id} className="sub" onClick={() => modal({ type: 'work', x: z })}>
                  {t(z, 'title')} ↗
                </button>
              ))}
            {d.ai.some((a) => a.title === x.title) && (
              <button className="sub" onClick={() => go('ai')}>
                {word('Cara saya bekerja dengan AI', 'How I work with AI')} ↗
              </button>
            )}
          </>
        )}
        {type === 'work' && (
          <>
            <M.h2 layoutId={'title' + x.id}>{t(x, 'title')}</M.h2>
            {link(x.phone) && (
              <Image unoptimized width={390} height={844} loading="lazy" alt={t(x, 'alt')} src={x.phone} />
            )}
            {link(x.cover) && <M.img layoutId={'work' + x.id} src={x.cover} alt={t(x, 'alt')} />}
            <p>{t(x, 'body')}</p>
            <Tags items={split(x.tags)} />
            {['problem', 'role', 'solution', 'result'].map(
              (k, i) =>
                t(x, k) && (
                  <article key={k}>
                    <h3>
                      {word(
                        ['Kebutuhan', 'Peran saya', 'Solusi', 'Hasil'][i],
                        ['Challenge', 'My role', 'Solution', 'Outcome'][i],
                      )}
                    </h3>
                    <p>{t(x, k)}</p>
                  </article>
                ),
            )}
            <Blocks id={x.id} />
            {split(x.gallery)
              .filter(link)
              .map((src, i) => (
                <Image
                  unoptimized
                  width={960}
                  height={600}
                  key={i}
                  loading="lazy"
                  src={src}
                  alt={t(x, 'alt')}
                />
              ))}
            {link(x.video) && <video controls playsInline preload="none" src={x.video} />}
            <div className="actions">
              {link(x.url) && (
                <a href={x.url} target="_blank" rel="noreferrer">
                  {word('Kunjungi situs', 'Visit site')} ↗
                </a>
              )}
              {link(x.github) && (
                <a href={x.github} target="_blank" rel="noreferrer">
                  GitHub ↗
                </a>
              )}
            </div>
            {d.projects.length > 1 && (
              <div className="actions">
                {[-1, 1].map((dir) => (
                  <button
                    key={dir}
                    onClick={() =>
                      modal({
                        type: 'work',
                        x: d.projects[
                          (d.projects.indexOf(x) + d.projects.length + dir) % d.projects.length
                        ],
                      })
                    }
                  >
                    {dir === 1 ? word('Berikutnya →', 'Next →') : word('← Sebelumnya', '← Previous')}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </M.div>
    </dialog>
  )
}
const panels = {
  home: Hero,
  about: About,
  career: Career,
  skills: Skills,
  ai: AI,
  projects: Work,
  education: Education,
  contact: Contact,
}
export default function Portfolio({ data, updated, preview = false }) {
  const d = useMemo(() => show(data), [data]),
    s = d.settings[0],
    { resolvedTheme, setTheme } = useTheme(),
    [lang, language] = useState('id'),
    [active, setActive] = useState('home'),
    [dialog, setDialog] = useState(null),
    [exploreCount, exploreAgain] = useState(0),
    [offline, off] = useState(false),
    [reconnected, reconnect] = useState(false),
    [consentHost, placeConsent] = useState(null),
    [upgrade, install] = useState(null)
  const calm =
    useSyncExternalStore(
      subscribeMotion,
      () => window.matchMedia(motionSetting).matches,
      () => false,
    ) || s.effect === 'off'
  const root = useRef(null),
    { scrollYProgress } = useScroll(),
    en = lang === 'en'
  const word = (id, other) => (en ? other : id),
    t = (v, k = 'title') => String((en && v?.[k + 'En']) || v?.[k] || '')
  const fmt = (str) =>
    str
      ? new Date(str).toLocaleDateString(en ? 'en-GB' : 'id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          timeZone: 'UTC',
        })
      : ''
  const destination = useRef(null)
  const closing = useRef(false)
  const modal = useCallback((next) => {
    if (closing.current) return
    if (!history.state?.rafDialog) {
      try {
        history.pushState({ rafDialog: true }, '')
      } catch {
        /* Native close still works without history. */
      }
    }
    setDialog(next)
  }, [])
  const close = useCallback(() => {
    if (closing.current) return
    closing.current = true
    if (history.state?.rafDialog) {
      try {
        history.back()
      } catch {
        /* The dialog can still be dismissed. */
      }
    }
    setDialog(null)
  }, [])
  useEffect(() => {
    // A reload can restore the marker without restoring React state.
    if (history.state?.rafDialog) history.replaceState(null, '')
    const back = () => {
      if (history.state?.rafDialog) history.replaceState(null, '')
      setDialog(null)
    }
    window.addEventListener('popstate', back)
    return () => window.removeEventListener('popstate', back)
  }, [])
  function navigate(id) {
    requestAnimationFrame(() => {
      const target = root.current?.querySelector('[data-section="' + CSS.escape(id) + '"]')
      if (target) {
        target.scrollIntoView({ behavior: calm ? 'instant' : 'smooth' })
        if (!preview) history.replaceState(null, '', '#' + id)
        setActive(id)
      }
    })
  }
  function go(id) {
    if (!dialog) return navigate(id)
    destination.current = id
    close()
  }
  function exited() {
    closing.current = false
    const id = destination.current
    destination.current = null
    if (id) navigate(id)
  }
  useEffect(() => {
    let initialLanguage = 'id'
    try {
      if (localStorage.getItem('app_lang') === 'en') initialLanguage = 'en'
    } catch {
      /* storage disabled */
    }
    language(initialLanguage)
    if (!preview) document.documentElement.lang = initialLanguage
    const status = (event) => {
      off(!navigator.onLine)
      reconnect(event?.type === 'online')
    }
    status()
    window.addEventListener('online', status)
    window.addEventListener('offline', status)
    const cmd = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (root.current?.querySelector('dialog[open]')) close()
        else modal({ type: 'search' })
      }
    }
    document.addEventListener('keydown', cmd)
    // Measure the active band in pixels. IntersectionObserver percentage margins
    // use width, which collapses the band on landscape screens.
    const sections = root.current.querySelectorAll('[data-section]')
    let io
    const track = () => {
      io?.disconnect()
      const screenHeight = window.innerHeight
      const offset = Math.floor(screenHeight * 0.25)
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) if (e.isIntersecting) setActive(e.target.dataset.section)
        },
        { rootMargin: '-' + offset + 'px 0px -' + Math.max(0, screenHeight - offset - 2) + 'px 0px' },
      )
      sections.forEach((el) => io.observe(el))
    }
    track()
    window.addEventListener('resize', track)
    const registrationEvents = new AbortController()
    if (!preview && 'serviceWorker' in navigator)
      navigator.serviceWorker
        .register('/sw.js', { updateViaCache: 'none' })
        .then((r) => {
          if (registrationEvents.signal.aborted) return
          navigator.serviceWorker.ready.then(({ active }) => {
            const urls = performance.getEntriesByType('resource').map((entry) => entry.name)
            active?.postMessage({ type: 'public-shell', urls })
          })
          if (r.waiting) install(r.waiting)
          r.addEventListener(
            'updatefound',
            () => {
              const sw = r.installing
              sw?.addEventListener(
                'statechange',
                () => {
                  if (sw.state === 'installed' && navigator.serviceWorker.controller) install(sw)
                },
                { signal: registrationEvents.signal },
              )
            },
            { signal: registrationEvents.signal },
          )
        })
        .catch(() => {})
    return () => {
      registrationEvents.abort()
      document.removeEventListener('keydown', cmd)
      io.disconnect()
      window.removeEventListener('resize', track)
      window.removeEventListener('online', status)
      window.removeEventListener('offline', status)
    }
  }, [preview, d, close, modal])
  function nav(isMobile) {
    const entries = (isMobile && d.mobile.length ? d.mobile : d.menu).map((m) => {
      const z = d.sections.find((x) => x.id === m.target)
      return { ...m, label: t(m, 'label') || t(z, 'label'), Icon: icons[m.iconName || m.target] || Layers }
    })
    if (isMobile) entries.push({ target: 'search', Icon: Search, label: word('Cari', 'Search') })
    const list =
      entries.length > (isMobile ? 5 : 6)
        ? [
            ...entries.slice(0, isMobile ? 4 : 5),
            { target: 'more', Icon: Ellipsis, label: word('Lainnya', 'More') },
          ]
        : entries
    return (
      <nav className={isMobile ? 'bottom glass' : 'desktop glass'}>
        {list.map(({ target, label, Icon }, i) => {
          const on = target === active || (target === 'more' && !list.some((m) => m.target === active))
          return (
            <M.button
              layout={!calm}
              key={target + i}
              aria-label={label}
              aria-current={on ? 'page' : undefined}
              onClick={() => (['more', 'search'].includes(target) ? modal({ type: target }) : go(target))}
            >
              {on && (
                <M.span className="activePill" layoutId={isMobile ? 'bottom' : 'top'} transition={ease} />
              )}
              {isMobile && <Icon size={18} />}
              {(!isMobile || on) && <span>{label}</span>}
            </M.button>
          )
        })}
      </nav>
    )
  }
  function theme() {
    const run = () => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
    if (!calm && document.startViewTransition) document.startViewTransition(run)
    else run()
  }
  return (
    <Text.Provider value={{ d, s, word, t, calm, fmt }}>
      <MotionConfig reducedMotion={calm ? 'always' : 'user'}>
        <div
          lang={lang}
          ref={root}
          className={'site ' + (preview ? 'preview ' : '') + (calm ? 'calm' : '')}
        >
          <header>
            <div className="wrap topbar">
              <button className="mark" onClick={() => go('home')}>
                {s.mark}
                <em>.</em>
              </button>
              {nav(false)}
              <div className="utilities">
                <button
                  className="find"
                  onClick={() => modal({ type: 'search' })}
                  aria-label={t(s, 'search')}
                >
                  <Search size={18} />
                  <kbd>⌘ K</kbd>
                </button>
                <button
                  id="language"
                  onClick={() => {
                    const next = en ? 'id' : 'en'
                    language(next)
                    if (!preview) {
                      try {
                        localStorage.setItem('app_lang', next)
                      } catch {
                        /* session-only preference */
                      }
                      document.documentElement.lang = next
                    }
                  }}
                >
                  <Globe size={15} />
                  {lang.toUpperCase()}
                </button>
                <button id="theme" aria-label={word('Ganti tema', 'Switch theme')} onClick={theme}>
                  <Sun className="sun" size={19} />
                  <Moon className="moon" size={19} />
                </button>
              </div>
            </div>
            {!calm && <M.div className="progress" style={{ scaleX: scrollYProgress }} />}
          </header>
          {nav(true)}
          {(offline || upgrade || reconnected) && (
            <button
              className="notice"
              onClick={() => {
                if (upgrade) {
                  navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), {
                    once: true,
                  })
                  upgrade.postMessage('activate')
                } else location.reload()
              }}
            >
              {offline
                ? t(s, 'offline') + ' ' + fmt(updated)
                : upgrade
                  ? word('Versi baru tersedia', 'Update available')
                  : word('Kembali online · Muat ulang', 'Back online · Refresh')}{' '}
              ↻
            </button>
          )}
          <main>
            {d.sections.map((z, i) => {
              const View = panels[z.id],
                home = z.id === 'home'
              return (
                <section key={z.id} id={z.id} data-section={z.id} className={home ? 'hero' : 'section'}>
                  <div className="wrap">
                    {!home && (
                      <>
                        <M.div
                          className="micro chapter"
                          initial={false}
                          whileInView={calm ? undefined : { x: [-12, 0], opacity: [0.3, 1] }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.45 }}
                        >
                          <span>
                            {String(i).padStart(2, '0')} / {t(z, 'label')}
                          </span>
                        </M.div>
                        <M.h2
                          initial={false}
                          whileInView={calm ? undefined : { y: [14, 0] }}
                          viewport={{ once: true }}
                        >
                          {t(z, 'title')}
                        </M.h2>
                      </>
                    )}
                    {t(z, 'body') && <p>{t(z, 'body')}</p>}
                    {View && (
                      <View
                        modal={modal}
                        go={go}
                        exploreCount={exploreCount}
                        blocked={!!dialog}
                        explore={(id) => {
                          exploreAgain({ id })
                          go('skills')
                        }}
                      />
                    )}
                    <Blocks id={z.id} />
                  </div>
                  {home && !preview && <div className="wrap consentHost" ref={placeConsent} />}
                </section>
              )
            })}
          </main>
          <footer className="wrap">
            <span>
              © {new Date().getFullYear()} {s.fullName}
            </span>
            <span>{t(s, 'footer')}</span>
            {!preview && (
              <TrafficConsent
                host={consentHost}
                active={active}
                word={word}
                hidden={!!dialog || !!upgrade}
              />
            )}
            <button onClick={() => go(d.sections[0]?.id)}>
              ↑ {t(s, 'toTop') || word('Ke atas', 'Back to top')}
            </button>
          </footer>
          <AnimatePresence onExitComplete={exited}>
            {dialog && <Panel key="details" state={dialog} close={close} modal={modal} go={go} />}
          </AnimatePresence>
        </div>
      </MotionConfig>
    </Text.Provider>
  )
}
