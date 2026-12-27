import { useReducedMotion } from 'framer-motion'
import { ArrowRight, Code2, LayoutGrid, Stethoscope } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import portrait from '../assets/shivraj-portrait.webp'
import clinicalClip from '../assets/peek/clinical-workflows.mp4'
import clinicalStill from '../assets/peek/clinical-workflows.jpg'
import systemsClip from '../assets/peek/design-systems.mp4'
import systemsStill from '../assets/peek/design-systems.jpg'
import reactClip from '../assets/peek/react-app.mp4'
import reactStill from '../assets/peek/react-app.jpg'
import { afterOpening } from '../lib/opening'
import { stepLenses, type Lens } from '../lib/lens'
import { isPaused } from '../lib/pause'
import { useEscape } from '../lib/useEscape'

/** `at` is where the skill's icon sits on the ring, in degrees clockwise from the top. */
const PEEKS = [
  { skill: 'Clinical workflows', Icon: Stethoscope, line: 'AuthCare, see the case study', to: '/work/authcare', clip: clinicalClip, still: clinicalStill, tint: 'peek-green', at: 0 },
  { skill: 'Design systems', Icon: LayoutGrid, line: 'Pharmacy automation, see the parts', to: '/work/pharmacy-automation#system', clip: systemsClip, still: systemsStill, tint: 'peek-coral', at: 240 },
  { skill: 'React + TypeScript', Icon: Code2, line: 'AuthCare, see the working app', to: '/work/authcare#app', clip: reactClip, still: reactStill, tint: 'peek-react', at: 120 },
]

/** Wait before opening, so passing over a skill does nothing, and before closing, so a small slip doesn't either (ms). */
const OPEN_AFTER = 80
const CLOSE_AFTER = 220
/** Longest a peek waits for its clip to be moving before it opens on the clip's first frame (ms). */
const PLAY_WAIT = 400
/** The first skill opens by itself once per visit, so people notice it: when, and for how long (ms). */
const HINT_AFTER = 4500
const HINT_FOR = 3200
const HINT_KEY = 'sk-peek-hint'

/** Head start the ring gets on the clip, so the two finish together (ms). */
const RING_LEAD = 180

/** Width of the lens's soft edge, as a share of the circle's width. */
const EDGE = 0.3

/** The point on the edge of a 100 x 100 circle next to a skill. */
function spot(at: number, radius = 50) {
  const a = (at * Math.PI) / 180
  return { x: 50 + radius * Math.sin(a), y: 50 - radius * Math.cos(a) }
}

/**
 * Shiv's photo with the skills around it as icons. From the icon you point at, a ring wraps around the photo and a lens
 * opens onto a short clip of the work, with the skill's name on it.
 */
export default function HeroPeek() {
  const reduce = useReducedMotion()
  const [active, setActive] = useState<number | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const photo = useRef<HTMLImageElement>(null)
  const names = useRef<HTMLDivElement>(null)
  const layers = useRef<(HTMLDivElement | null)[]>([])
  const videos = useRef<(HTMLVideoElement | null)[]>([])
  const timer = useRef(0)
  const touched = useRef(false)
  const used = useRef(false)
  /** Counts requests, so a clip that starts late can't open after the pointer has moved on. */
  const wanted = useRef(0)
  const engine = useRef({
    lenses: PEEKS.map((): Lens => ({ open: 0, speed: 0 })),
    stack: PEEKS.map((_, i) => i),
    active: null as number | null,
    /** Width of the circle, in pixels. */
    size: 0,
    frame: 0,
    last: 0,
  })

  const load = useCallback((i: number) => {
    const v = videos.current[i]
    if (!v || v.preload === 'auto') return
    v.poster = PEEKS[i].still
    if (reduce) return
    v.preload = 'auto'
    v.load() // iPhone Safari ignores a changed preload without this
  }, [reduce])

  const draw = useCallback(() => {
    const { lenses, stack } = engine.current
    lenses.forEach((lens, i) => {
      const el = layers.current[i]
      const v = videos.current[i]
      if (!el || !v) return
      const p = lens.open
      el.style.visibility = p > 0 ? 'visible' : 'hidden'
      el.style.zIndex = String(stack.indexOf(i) + 1)
      if (p === 0 && !v.paused && engine.current.active !== i) {
        // rewound while hidden, so the next opening starts on the first frame instead of jumping back to it
        v.pause()
        v.currentTime = 0
      }
      if (reduce) {
        el.style.opacity = String(p)
        return
      }
      // The lens grows from the skill's side of the circle, and is past the far side before it settles. Only the lens
      // moves: browsers place a video on whole pixels, so scaling one a little each frame makes it visibly shake.
      const q = Math.min(1, p * 1.1)
      const r = q * (1 + EDGE) * engine.current.size
      const { x, y } = spot(PEEKS[i].at)
      el.style.maskImage = el.style.webkitMaskImage =
        q === 1 ? 'none' : `radial-gradient(circle at ${x}% ${y}%, #000 ${Math.max(0, r - EDGE * engine.current.size)}px, transparent ${r}px)`
      el.style.opacity = String(Math.min(1, p * 2.5))
    })
    const p = Math.max(...lenses.map((l) => l.open))
    if (names.current) names.current.style.opacity = String(Math.min(1, Math.max(0, (p - 0.35) / 0.5)))
    if (photo.current && !reduce) {
      photo.current.style.transform = p ? `scale(${1 + 0.07 * p})` : ''
      photo.current.style.filter = p ? `blur(${(7 * p).toFixed(2)}px)` : ''
    }
  }, [reduce])

  const run = useCallback(() => {
    const e = engine.current
    if (e.frame) return
    e.last = performance.now()
    e.size = layers.current[0]?.offsetWidth ?? 0
    const tick = (now: number) => {
      const dt = Math.min(0.04, Math.max(0, (now - e.last) / 1000))
      e.last = now
      const moving = stepLenses(e.lenses, e.stack, e.active, dt)
      draw()
      e.frame = moving ? requestAnimationFrame(tick) : 0
    }
    e.frame = requestAnimationFrame(tick)
  }, [draw])

  /** Lights up the skill right away, then opens the lens once its clip is moving. */
  const show = useCallback(
    async (i: number | null) => {
      window.clearTimeout(timer.current)
      setActive(i)
      wanted.current += 1
      const token = wanted.current
      const e = engine.current
      if (i === e.active) return
      const v = i === null ? null : videos.current[i]
      if (i === null || !v) {
        e.active = null
        return run()
      }
      load(i)
      if (!reduce) {
        const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms))
        await Promise.all([wait(RING_LEAD), Promise.race([v.play().catch(() => {}), wait(PLAY_WAIT)])])
      }
      if (token !== wanted.current) return
      e.active = i
      run()
    },
    [load, reduce, run],
  )

  // works for a peek opened with the pointer too, wherever the keyboard is
  useEscape(active !== null, useCallback(() => void show(null), [show]))

  const later = (i: number | null, ms: number) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => show(i), ms)
  }

  // The clips wait until the page itself has loaded. The hint plays once, only if the photo is on screen and unused.
  useEffect(() => {
    let idle = 0
    let cancel = () => {}
    let hint = 0
    let end = 0
    const start = () => {
      cancel = afterOpening(() => {
        idle = window.setTimeout(() => PEEKS.forEach((_, i) => load(i)), 500)
      })
      if (reduce || sessionStorage.getItem(HINT_KEY)) return
      hint = window.setTimeout(() => {
        const box = root.current?.getBoundingClientRect()
        if (used.current || document.hidden || isPaused() || !box || box.top < 0 || box.bottom > window.innerHeight + 40) return
        sessionStorage.setItem(HINT_KEY, '1')
        show(0)
        end = window.setTimeout(() => !used.current && show(null), HINT_FOR)
      }, HINT_AFTER)
    }
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    const away = (ev: Event) => {
      if (!touched.current || root.current?.contains(ev.target as Node)) return
      touched.current = false
      show(null)
    }
    document.addEventListener('pointerdown', away)
    const e = engine.current
    return () => {
      cancel()
      window.removeEventListener('load', start)
      document.removeEventListener('pointerdown', away)
      for (const t of [idle, hint, end, timer.current]) window.clearTimeout(t)
      cancelAnimationFrame(e.frame)
      e.frame = 0
    }
  }, [load, reduce, show])

  const enter = (i: number) => (ev: PointerEvent) => {
    if (ev.pointerType === 'touch') return
    used.current = true
    later(i, OPEN_AFTER)
  }
  /** A first tap opens the peek, a second one follows the link. */
  const tap = (i: number) => (ev: MouseEvent) => {
    if (!touched.current || active === i) return
    ev.preventDefault()
    show(i)
  }
  const press = (ev: PointerEvent) => {
    used.current = true
    touched.current = ev.pointerType === 'touch'
  }

  return (
    <div
      ref={root}
      className="peek"
      data-open={active !== null || undefined}
      onPointerDown={press}
      onPointerEnter={(ev) => {
        // coming back before it has closed keeps the peek open
        if (ev.pointerType !== 'touch') window.clearTimeout(timer.current)
      }}
      onPointerLeave={(ev) => ev.pointerType !== 'touch' && later(null, CLOSE_AFTER)}
      onBlur={(ev) => !ev.currentTarget.contains(ev.relatedTarget) && !touched.current && later(null, CLOSE_AFTER)}
    >
      <div className="peek-photo relative mx-auto aspect-square">
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible" fill="none" aria-hidden>
          <circle cx="50" cy="50" r="49.4" className="peek-track" />
          {PEEKS.map((p, i) => (
            <circle key={p.clip} cx="50" cy="50" r="49.4" pathLength={1} transform={`rotate(${p.at - 90} 50 50)`} className={`peek-ring ${p.tint}`} data-on={active === i || undefined} />
          ))}
        </svg>
        <div className="absolute inset-[3.2%] isolate overflow-hidden rounded-full">
          <img ref={photo} src={portrait} alt="Shivraj Konkipudi" width={640} height={640} decoding="async" className="h-full w-full object-cover" />
          {PEEKS.map((p, i) => (
            <div key={p.clip} ref={(el) => void (layers.current[i] = el)} className="invisible absolute inset-0" aria-hidden>
              <video ref={(el) => void (videos.current[i] = el)} src={p.clip} className="h-full w-full object-cover" muted loop playsInline preload="none" tabIndex={-1} />
            </div>
          ))}
          <div ref={names} className="peek-names" aria-hidden>
            {PEEKS.map((p, i) => (
              <p key={p.clip} data-on={active === i || undefined}>
                {p.skill}
              </p>
            ))}
          </div>
        </div>
        <ul>
          {PEEKS.map((p, i) => {
            const { x, y } = spot(p.at, 49.4)
            return (
              <li key={p.to} className={`peek-spot ${p.tint}`} style={{ left: `${x}%`, top: `${y}%` }}>
                <Link
                  to={p.to}
                  className="peek-skill"
                  data-on={active === i || undefined}
                  aria-label={`${p.skill}: ${p.line}`}
                  onPointerEnter={enter(i)}
                  onPointerLeave={() => window.clearTimeout(timer.current)}
                  onClick={tap(i)}
                  onFocus={(ev) => {
                    if (!ev.currentTarget.matches(':focus-visible')) return
                    used.current = true
                    show(i)
                  }}
                >
                  <span>
                    <p.Icon aria-hidden />
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
      {/* always takes up its line, so nothing moves when it appears; the skills are the same links for keyboards */}
      <div className="peek-lines relative h-7 text-[13px] sm:text-[14px]" aria-hidden>
        {PEEKS.map((p, i) => (
          <Link key={p.to} to={p.to} tabIndex={-1} className={`peek-line ${p.tint}`} data-on={active === i || undefined}>
            {p.line} <ArrowRight size={14} />
          </Link>
        ))}
      </div>
    </div>
  )
}
