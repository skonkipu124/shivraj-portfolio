import '@fontsource/elsie/latin-900.css'
import { m, useInView, useReducedMotion } from 'framer-motion'
import { useRef, type ReactNode } from 'react'
import { EASE } from '../lib/motion'

/**
 * Dark-mode footer: Capricorn as a small star-chart poster. The name and "The goat" sit over a hairline, the
 * constellation hangs in open sky below it, and three words about the sign close it off.
 *
 * The stars are where they are in the real sky (from their right ascension and declination, east to the left), each
 * with its own ornament. When it comes into view the stars open one by one, then dash-dot lines join them up; after
 * that they only twinkle. With reduced motion everything is simply there.
 */

const W = 520
const H = 270
const INK = '#F3EBDD'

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
  at(21.1, -12.54, 15, 'flower'), // Algedi
  at(20.4, -14.78, 19, 'burst'), // Dabih
  at(9.76, -17.23, 15, 'ringed'), // Theta
  at(5.9, -16.83, 10, 'outline'), // Iota
  at(1.65, -16.66, 9, 'spark'), // Nashira
  at(0, -16.13, 20, 'rays'), // Deneb Algedi
  at(2.37, -19.47, 11, 'ringed'), // Epsilon
  at(4.84, -22.41, 14, 'outline'), // Zeta
  at(9.5, -25, 9, 'burst'), // 24 Capricorni
  at(13.1, -26.92, 16, 'rays'), // Omega
  at(14.5, -25.27, 10, 'spark'), // Psi
]
const LINES = STARS.map((_, i): [number, number] => [i, i + 1 < STARS.length ? i + 1 : 1])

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
      <path d={starPath(6, r, r * 0.5)} fill="rgb(var(--c-surface))" stroke={INK} strokeWidth={1.1} strokeLinejoin="round" />
      <path d={starPath(6, r * 0.5, r * 0.2)} fill={INK} />
    </>
  ),
  flower: (r) => (
    <>
      <path d={starPath(8, r * 0.8, r * 0.42)} fill="rgb(var(--c-surface))" stroke={INK} strokeWidth={1.1} strokeLinejoin="round" />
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
    <div ref={ref} className={`flex flex-col ${className}`} style={{ color: INK }}>
      <div className="flex items-end justify-between border-b pb-2.5" style={{ borderColor: `${INK}66` }}>
        <p className="font-poster text-[36px] uppercase leading-[0.9] sm:text-[46px]">Capricorn</p>
        <p className="text-[13px] uppercase leading-none tracking-label sm:text-[15px]">The goat</p>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="my-3 min-h-0 w-full flex-1 overflow-visible" fill="none">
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
        {LINES.map(([a, b], i) => {
          const A = STARS[a]
          const B = STARS[b]
          return (
            <m.line
              key={i}
              x1={A.x}
              y1={A.y}
              stroke={INK}
              strokeWidth={1.2}
              strokeDasharray="5 3 1.2 3"
              initial={{ x2: A.x, y2: A.y, opacity: 0 }}
              animate={show ? { x2: B.x, y2: B.y, opacity: 0.85 } : undefined}
              transition={reduce ? still : { duration: LINE_TIME, delay: LINES_AT + i * LINE_TIME * 0.8, ease: 'easeInOut', opacity: { duration: 0.01, delay: LINES_AT + i * LINE_TIME * 0.8 } }}
            />
          )
        })}
        {STARS.map((s, i) => (
          <g key={i} transform={`translate(${n(s.x)} ${n(s.y)})`}>
            <m.g
              initial={{ scale: 0, opacity: 0 }}
              animate={show ? { scale: 1, opacity: 1 } : undefined}
              transition={reduce ? still : { duration: 0.6, delay: i * STAR_GAP, ease: EASE }}
            >
              <circle
                r={s.r * 2.3}
                fill="url(#cap-glow)"
                className="star-twinkle"
                style={{ animationDelay: `${-i * 1.3}s`, animationPlayState: onScreen ? 'running' : 'paused' }}
              />
              {/* clears the line behind the open parts of the ornament */}
              <circle r={s.r + 2} fill="rgb(var(--c-surface))" opacity={s.look === 'burst' || s.look === 'spark' ? 0 : 0.85} />
              {LOOKS[s.look](s.r)}
            </m.g>
          </g>
        ))}
      </svg>

      <p className="flex items-center justify-between font-poster text-[18px] leading-none sm:text-[25px]">
        <span>Patient</span>
        <span className="h-[1.3em] w-px bg-current opacity-60" />
        <span>Independent</span>
        <span className="h-[1.3em] w-px bg-current opacity-60" />
        <span>Reliable</span>
      </p>
    </div>
  )
}
