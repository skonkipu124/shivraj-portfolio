import { useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'

/**
 * Seconds per week: the page rests; it tugs loose along its zigzag edge, right side first;
 * then it drops away like a leaf, swaying as it falls out of the tile.
 */
const HOLD = 0.5
const TUG = 0.25
const FALL = 0.8
/** The fall starts before the tug finishes, so tearing and falling are one motion. */
const FALL_AT = TUG * 0.6
const TEAR = FALL_AT + FALL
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

/** The tug: the right side tears first, so the page pivots on its top left corner. */
const PIVOT_X = L
const PIVOT_Y = ZIG_LO
const TUG_ANGLE = 9
/** The fall: swings left and right, tilting into each swing, as it drops out of the tile. */
const DROP = 28
const SWAY = 2.5
const SWINGS = 0.9
const TILT = 20

const f = (n: number) => +n.toFixed(2)
const clamp = (t: number) => Math.min(1, Math.max(0, t))
const smooth = (t: number) => (1 - Math.cos(Math.PI * clamp(t))) / 2
const rad = (deg: number) => (deg * Math.PI) / 180

/** One frame of the tear, t seconds after it starts. */
function frame(t: number) {
  const tug = smooth(t / TUG)
  const s = clamp((t - FALL_AT) / FALL)
  // Tug: rotate about the top left corner, so the page's centre swings down to the right.
  const a = rad(TUG_ANGLE * tug)
  const dx = CX - PIVOT_X
  const dy = CY - PIVOT_Y
  const tx = PIVOT_X + dx * Math.cos(a) - dy * Math.sin(a)
  const ty = PIVOT_Y + dx * Math.sin(a) + dy * Math.cos(a)
  // Fall: gravity starts it slowly, air keeps it steady; it sways and tilts toward the swing.
  const phase = 2 * Math.PI * SWINGS * s
  const sway = SWAY * Math.sin(phase) * Math.min(1, s * 4)
  // Gravity: it starts falling as it tears and keeps speeding up until it is out of the tile.
  const drop = DROP * (s * s * 0.75 + s * 0.25)
  const tilt = TUG_ANGLE * (1 - Math.min(1, s * 3)) + TILT * Math.cos(phase - Math.PI / 2) * Math.min(1, s * 3)
  return {
    move: `${f(tx + sway)} ${f(ty + drop)}`,
    spin: f(tilt),
    edge: f(0.7 * clamp(t / 0.1)),
    fade: f(1 - clamp((s - 0.7) / 0.3)),
  }
}

/** Keyframes for one week: still while the page rests, sampled while it tears and falls. */
const steps = Math.round(TEAR * FPS)
const times = [0, ...Array.from({ length: steps + 1 }, (_, i) => HOLD + (i / steps) * TEAR)]
const frames = times.map((t) => frame(Math.max(0, t - HOLD)))
const keyTimes = times.map((t) => +(t / WEEK).toFixed(5)).join(';')
const values = (k: keyof ReturnType<typeof frame>) => frames.map((fr) => fr[k]).join(';')
const week = { dur: `${WEEK}s`, repeatCount: 'indefinite' as const, keyTimes }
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
 * "4 weeks": a tear-off calendar. Each week's page, with a perforated zigzag top, tugs loose
 * and falls like a leaf, swinging side to side, to show the next week underneath: 1, 2, 3, 4,
 * then 1 again. Sampled SVG <animate> keyframes so it runs in Safari; pauses while off
 * screen; a still week 1 under prefers-reduced-motion.
 */
export default function FlipCalendarIcon({ size = 24 }: { size?: number }) {
  const ref = useRef<SVGSVGElement>(null)
  const inView = useInView(ref, { margin: '-20px' })
  const reduce = useReducedMotion()

  useEffect(() => {
    const svg = ref.current
    if (!svg || reduce) return
    if (inView) svg.unpauseAnimations()
    else svg.pauseAnimations()
  }, [inView, reduce])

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
            <animate attributeName="opacity" values={values('fade')} {...week} />
            <animateTransform attributeName="transform" type="translate" values={values('move')} {...week} />
            <g>
              <animateTransform attributeName="transform" type="rotate" values={values('spin')} {...week} />
              <g transform={`translate(${-CX} ${-CY})`} strokeWidth={1}>
                <path d={PAGE} fill={TILE} strokeOpacity={0}>
                  <animate attributeName="stroke-opacity" values={values('edge')} {...week} />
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
