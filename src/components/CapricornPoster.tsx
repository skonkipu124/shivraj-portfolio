import { m, useInView, useReducedMotion } from 'framer-motion'
import { useRef, type ReactNode } from 'react'
import { EASE } from '../lib/motion'

/**
 * Dark-mode footer: Capricorn as a small star chart. The constellation hangs in open sky, with its name, "The goat"
 * and three words about the sign as a caption below. The caption uses the same type sizes and colors as the text on
 * the other side of the footer: heading, body, small print.
 *
 * The stars are where they are in the real sky (from their right ascension and declination, east to the left), each
 * with its own ornament. When it comes into view the stars open one by one, then dash-dot lines join them up; after
 * that they only twinkle. With reduced motion everything is simply there.
 */

const W = 520
const H = 270
const INK = '#DCE8FF' // starlight, a shade of the moon over the lake

type Look = 'burst' | 'ringed' | 'rays' | 'outline' | 'flower' | 'spark'
type Star = { x: number; y: number; r: number; look: Look }

/** degrees west of Deneb Algedi (scaled for the declination) and declination, to drawing units */
const at = (west: number, dec: number, r: number, look: Look): Star => ({
  x: 34 + west * 21.4,
  y: 30 + (-12.54 - dec) * 14.6,
  r,
  look,
})

/** in the order the line visits them, round the figure */
const STARS: Star[] = [
  at(21.1, -12.54, 11, 'flower'), // Algedi
  at(20.4, -14.78, 16, 'burst'), // Dabih
  at(9.76, -17.23, 12, 'ringed'), // Theta
  at(5.9, -16.83, 8, 'outline'), // Iota
  at(1.65, -16.66, 8, 'spark'), // Nashira
  at(0, -16.13, 16, 'rays'), // Deneb Algedi
  at(2.37, -19.47, 9.5, 'ringed'), // Epsilon
  at(4.84, -22.41, 11, 'outline'), // Zeta
  at(9.5, -25, 8, 'burst'), // 24 Capricorni
  at(13.1, -26.92, 13, 'rays'), // Omega
  at(14.5, -25.27, 9, 'spark'), // Psi
]
/** From each star to the next, stopping just short of both so the lines never run through an ornament. */
const LINES = STARS.map((a, i) => {
  const b = STARS[i + 1 < STARS.length ? i + 1 : 1]
  const d = Math.hypot(b.x - a.x, b.y - a.y)
  const from = (a.r + 3) / d
  const to = 1 - (b.r + 3) / d
  const on = (t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
  return { a: on(from), b: on(Math.max(from, to)) }
})

// intro timing, in seconds
const STAR_GAP = 0.09
const LINES_AT = 0.9
const LINE_TIME = 0.28

const n = (v: number) => +v.toFixed(2)

/** A star with `points` points between radius `ri` and `r`, one point straight up. */
function starPath(points: number, r: number, ri: number, turn = 0) {
  let d = ''
  for (let i = 0; i < points * 2; i++) {
    const a = (i * Math.PI) / points - Math.PI / 2 + turn
    const q = i % 2 ? ri : r
    d += `${i ? 'L' : 'M'}${n(Math.cos(a) * q)} ${n(Math.sin(a) * q)}`
  }
  return `${d}Z`
}

/** Evenly spread short strokes pointing outward, from radius `a` to `b`. */
function rayPath(count: number, a: number, b: number) {
  let d = ''
  for (let i = 0; i < count; i++) {
    const t = ((i + 0.5) * 2 * Math.PI) / count
    d += `M${n(Math.cos(t) * a)} ${n(Math.sin(t) * a)}L${n(Math.cos(t) * b)} ${n(Math.sin(t) * b)}`
  }
  return d
}

/** A ring of dots at radius `r`. */
function Dots({ count, r, size }: { count: number; r: number; size: number }) {
  return Array.from({ length: count }, (_, i) => {
    const t = ((i + 0.5) * 2 * Math.PI) / count
    return <circle key={i} cx={n(Math.cos(t) * r)} cy={n(Math.sin(t) * r)} r={size} fill={INK} />
  })
}

const LOOKS: Record<Look, (r: number) => ReactNode> = {
  burst: (r) => (
    <>
      <path d={starPath(4, r, r * 0.16)} fill={INK} />
      <path d={starPath(4, r * 0.72, r * 0.2, Math.PI / 4)} fill={INK} />
    </>
  ),
  ringed: (r) => (
    <>
      <path d={starPath(6, r * 0.72, r * 0.26)} fill={INK} />
      <Dots count={12} r={r} size={0.95} />
    </>
  ),
  rays: (r) => (
    <>
      <path d={starPath(8, r * 0.62, r * 0.26)} fill={INK} />
      <path d={rayPath(24, r * 0.72, r)} stroke={INK} strokeWidth={0.9} strokeLinecap="round" />
    </>
  ),
  outline: (r) => (
    <>
      <path d={starPath(6, r, r * 0.5)} stroke={INK} strokeWidth={1.1} strokeLinejoin="round" />
      <path d={starPath(6, r * 0.5, r * 0.2)} fill={INK} />
    </>
  ),
  flower: (r) => (
    <>
      <path d={starPath(8, r * 0.8, r * 0.42)} stroke={INK} strokeWidth={1.1} strokeLinejoin="round" />
      <path d={starPath(8, r * 0.46, r * 0.18, Math.PI / 8)} fill={INK} />
      <Dots count={16} r={r} size={0.75} />
    </>
  ),
  spark: (r) => <path d={starPath(4, r, r * 0.2)} fill={INK} />,
}

/** Fine stardust, thinning out toward the edges so the sky has no visible frame. Same places on every visit. */
const DUST = (() => {
  let s = 11
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647
  return Array.from({ length: 230 }, () => {
    const x = rand() * W
    const y = rand() * H
    const edge = Math.min(1, Math.min(x, W - x) / 90, Math.min(y, H - y) / 50)
    return { x: n(x), y: n(y), r: n(0.4 + rand() * 0.6), a: n((0.15 + rand() * 0.5) * edge) }
  })
})()

export default function CapricornPoster({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.35 })
  const onScreen = useInView(ref)
  const reduce = useReducedMotion()
  const show = seen || !!reduce
  const still = { duration: 0 }

  return (
    <div ref={ref} className={`flex flex-col items-center ${className}`}>
      <svg viewBox={`0 0 ${W} ${H}`} className="min-h-0 w-full flex-1 overflow-visible" fill="none">
        <defs>
          <radialGradient id="cap-glow">
            <stop offset="0" stopColor={INK} stopOpacity="0.34" />
            <stop offset="0.4" stopColor={INK} stopOpacity="0.1" />
            <stop offset="1" stopColor={INK} stopOpacity="0" />
          </radialGradient>
        </defs>
        {DUST.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={INK} opacity={d.a} />
        ))}
        {LINES.map(({ a, b }, i) => (
          <m.line
            key={i}
            x1={a.x}
            y1={a.y}
            stroke={INK}
            strokeWidth={1}
            strokeDasharray="5 3 1.2 3"
            initial={{ x2: a.x, y2: a.y, opacity: 0 }}
            animate={show ? { x2: b.x, y2: b.y, opacity: 0.75 } : undefined}
            transition={reduce ? still : { duration: LINE_TIME, delay: LINES_AT + i * LINE_TIME * 0.8, ease: 'easeInOut', opacity: { duration: 0.01, delay: LINES_AT + i * LINE_TIME * 0.8 } }}
          />
        ))}
        {STARS.map((s, i) => (
          <g key={i} transform={`translate(${n(s.x)} ${n(s.y)})`}>
            <m.g
              initial={{ scale: 0, opacity: 0 }}
              animate={show ? { scale: 1, opacity: 1 } : undefined}
              transition={reduce ? still : { duration: 0.6, delay: i * STAR_GAP, ease: EASE }}
            >
              <circle
                r={s.r * 2.6}
                fill="url(#cap-glow)"
                className="star-twinkle"
                style={{ animationDelay: `${-i * 1.3}s`, animationPlayState: onScreen ? 'running' : 'paused' }}
              />
              {LOOKS[s.look](s.r)}
            </m.g>
          </g>
        ))}
      </svg>

      <p className="mt-5 flex items-baseline gap-3">
        <span className="font-display text-[30px] font-bold leading-none tracking-tightest text-ink">Capricorn</span>
        <span className="text-[17px] leading-none text-body">The goat</span>
      </p>
      <p className="mt-4 flex items-center gap-3 text-[15px] leading-none text-muted">
        <span>Patient</span>
        <span className="h-3.5 w-px bg-line-strong" />
        <span>Independent</span>
        <span className="h-3.5 w-px bg-line-strong" />
        <span>Reliable</span>
      </p>
    </div>
  )
}
