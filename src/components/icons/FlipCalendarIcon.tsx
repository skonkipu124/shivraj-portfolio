import { useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { usePaused } from '../../lib/pause'

/**
 * Seconds per week: the page rests; it swings down from one top corner as the perforation
 * gives way; the last bit tears and it falls, swaying like a leaf, out of the tile. Pages
 * alternate corners: week 1 hangs from its top left, week 2 from its top right, and so on.
 */
const HOLD = 0.4
const HANG = 0.45
const FALL = 0.95
const TEAR = HANG + FALL
const WEEK = HOLD + TEAR
const WEEKS = 4
const FPS = 50
const TILE = 'rgb(var(--c-teal-tint))'

/** The page, below the calendar's header line, with a perforated zigzag top edge. */
const L = 4
const R = 20
const B = 21
const TOOTH = 2
const ZIG_HI = 11.4
const ZIG_LO = 12.4
const CX = (L + R) / 2
const CY = (ZIG_HI + B) / 2
const zig = Array.from({ length: (R - L) / TOOTH }, (_, i) => {
  const x = L + i * TOOTH
  return `L${x + TOOTH / 2} ${ZIG_HI}L${x + TOOTH} ${ZIG_LO}`
}).join('')
const ZIGZAG = `M${L} ${ZIG_LO}${zig}`
const PAGE = `${ZIGZAG}V${B}H${L}Z`

/** Hanging from the top left corner, the page swings this far before the last bit tears. */
const HANG_ANGLE = (38 * Math.PI) / 180
/** Free fall: gravity and air drag (units/s²), plus a leaf's wobble and glide. */
const GRAVITY = 70
const DRAG = 2.2
const WOBBLE = 55
const DAMP = 1.2
const GLIDE = 45
const GONE = 30

const f = (n: number) => +n.toFixed(2)
const clamp = (t: number) => Math.min(1, Math.max(0, t))

/**
 * The page's path for one tear, hanging from its top left corner: [time, centre x, centre y,
 * angle in degrees]. Swings under gravity until it tears, then a small physics simulation.
 */
function simulate() {
  const px = L
  const py = ZIG_LO
  const rx = CX - px
  const ry = CY - py
  const at = (th: number) => [px + rx * Math.cos(th) - ry * Math.sin(th), py + rx * Math.sin(th) + ry * Math.cos(th)]
  const out: [number, number, number, number][] = []
  const steps = Math.round(TEAR * FPS)
  // Hanging: the angle grows like a fall, slow at first and quicker as more paper gives.
  let th = 0
  let w = 0
  let x = CX
  let y = CY
  let vx = 0
  let vy = 0
  const sub = 10
  const dt = 1 / FPS / sub
  for (let i = 0; i <= steps; i++) {
    const t = i / FPS
    if (t <= HANG) {
      const u = t / HANG
      th = HANG_ANGLE * u * u
      w = (2 * HANG_ANGLE * u) / HANG
      ;[x, y] = at(th)
      // Velocity of the centre as it swings about the corner, carried into the fall.
      vx = -w * (rx * Math.sin(th) + ry * Math.cos(th))
      vy = w * (rx * Math.cos(th) - ry * Math.sin(th))
    } else {
      for (let k = 0; k < sub; k++) {
        // A leaf: it wobbles back and forth about level, and glides toward its low side.
        const alpha = -WOBBLE * th - DAMP * w
        const ax = GLIDE * Math.sin(th) * Math.min(1, Math.abs(vy) / 10) - DRAG * vx
        const ay = GRAVITY - DRAG * vy - 0.4 * GLIDE * Math.abs(Math.sin(th))
        w += alpha * dt
        th += w * dt
        vx += ax * dt
        vy += ay * dt
        x += vx * dt
        y += vy * dt
      }
    }
    out.push([t, x, y, (th * 180) / Math.PI])
  }
  return out
}

/** Keyframes for two weeks: hung from the left corner, then mirrored from the right one. */
function build() {
  const path = simulate()
  const times: number[] = []
  const move: string[] = []
  const spin: number[] = []
  const edge: number[] = []
  const fade: number[] = []
  for (const side of [1, -1]) {
    const start = side === 1 ? 0 : WEEK
    const rest = (t: number) => {
      times.push(t)
      move.push(`${CX} ${CY}`)
      spin.push(0)
      edge.push(0)
      fade.push(1)
    }
    rest(start)
    for (const [t, x, y, deg] of path) {
      times.push(start + HOLD + t)
      move.push(`${f(CX + side * (x - CX))} ${f(y)}`)
      spin.push(f(side * deg))
      edge.push(f(0.7 * clamp(t / 0.1)))
      fade.push(f(1 - clamp((y - CY - GONE * 0.55) / (GONE * 0.45))))
    }
  }
  const dur = 2 * WEEK
  return {
    keyTimes: times.map((t) => +(t / dur).toFixed(5)).join(';'),
    move: move.join(';'),
    spin: spin.join(';'),
    edge: edge.join(';'),
    fade: fade.join(';'),
    dur: `${dur}s`,
  }
}

const anim = build()
const pair = { dur: anim.dur, repeatCount: 'indefinite' as const, keyTimes: anim.keyTimes }
const month = { dur: `${WEEK * WEEKS}s`, repeatCount: 'indefinite' as const, calcMode: 'discrete' as const }

/** Shows week w (0-based) for one week of the month, `ahead` weeks early. */
function showWeek(w: number, ahead: number) {
  const from = (w - ahead + WEEKS) % WEEKS
  const keys = Array.from({ length: WEEKS }, (_, k) => (k === from ? 1 : 0))
  return { keyTimes: keys.map((_, k) => k / WEEKS).join(';'), values: keys.join(';') }
}

function Digit({ week }: { week: number }) {
  return (
    <text
      x={CX}
      y={CY + 0.2}
      fill="currentColor"
      stroke="none"
      fontSize="8"
      fontWeight="700"
      textAnchor="middle"
      dominantBaseline="central"
    >
      {week}
    </text>
  )
}

/**
 * "4 weeks": a tear-off calendar. Each week's page, with a perforated zigzag top, swings down
 * from one top corner (left, then right, alternating) until it tears free and falls like a
 * leaf, showing the next week underneath: 1, 2, 3, 4,
 * then 1 again. Sampled SVG <animate> keyframes so it runs in Safari; pauses while off
 * screen; a still week 1 under prefers-reduced-motion.
 */
export default function FlipCalendarIcon({ size = 24 }: { size?: number }) {
  const ref = useRef<SVGSVGElement>(null)
  const inView = useInView(ref, { margin: '-20px' })
  const paused = usePaused()
  const reduce = useReducedMotion()

  useEffect(() => {
    const svg = ref.current
    if (!svg || reduce) return
    if (inView && !paused) svg.unpauseAnimations()
    else svg.pauseAnimations()
  }, [inView, paused, reduce])

  const weeks = Array.from({ length: WEEKS }, (_, w) => w)

  return (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      overflow="visible"
      aria-hidden
    >
      {/* Lucide calendar */}
      <path d="M8 2v4M16 2v4" />
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M3 10h18" />

      {reduce ? (
        <>
          <path d={ZIGZAG} strokeWidth={1} strokeOpacity={0.6} />
          <Digit week={1} />
        </>
      ) : (
        <>
          {/* The page underneath is always one week ahead of the page on top. */}
          <path d={ZIGZAG} strokeWidth={1} strokeOpacity={0.6} />
          {weeks.map((w) => (
            <g key={w} opacity={0}>
              <animate attributeName="opacity" {...showWeek(w, 1)} {...month} />
              <Digit week={w + 1} />
            </g>
          ))}
          {/* The page on top tears away each week and comes back as the next one. */}
          <g>
            <animate attributeName="opacity" values={anim.fade} {...pair} />
            <animateTransform attributeName="transform" type="translate" values={anim.move} {...pair} />
            <g>
              <animateTransform attributeName="transform" type="rotate" values={anim.spin} {...pair} />
              <g transform={`translate(${-CX} ${-CY})`} strokeWidth={1}>
                <path d={PAGE} fill={TILE} strokeOpacity={0}>
                  <animate attributeName="stroke-opacity" values={anim.edge} {...pair} />
                </path>
                <path d={ZIGZAG} strokeOpacity={0.6} />
                {weeks.map((w) => (
                  <g key={w} opacity={0}>
                    <animate attributeName="opacity" {...showWeek(w, 0)} {...month} />
                    <Digit week={w + 1} />
                  </g>
                ))}
              </g>
            </g>
          </g>
        </>
      )}
    </svg>
  )
}
