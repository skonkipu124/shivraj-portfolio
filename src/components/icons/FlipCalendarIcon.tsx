import { useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useId, useRef } from 'react'

/**
 * Seconds per week: the page rests, its bottom left corner curls up toward the top right,
 * then the page tears free and tumbles off past the top right corner.
 */
const HOLD = 0.5
const PEEL = 0.55
const FLY = 0.7
/** The fly starts a little before the curl finishes, so the tear feels like one motion. */
const FLY_AT = PEEL * 0.8
const TEAR = FLY_AT + FLY
const WEEK = HOLD + TEAR
const WEEKS = 4
const FPS = 50
const TILE = 'rgb(var(--c-teal-tint))'

/** The page, below the calendar's header line. */
const L = 4
const R = 20
const T = 11
const B = 21
const CX = (L + R) / 2
const CY = (T + B) / 2
/** The corner lifts along this direction (unit vector, up and to the right). */
const UX = 0.78
const UY = -0.625
/** How far the fold line travels from the corner: the curl's size. */
const CURL = 5.4

type Pt = [number, number]
const f = (n: number) => +n.toFixed(2)
const pt = ([x, y]: Pt) => `${f(x)} ${f(y)}`
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
const clamp = (t: number) => Math.min(1, Math.max(0, t))
const smooth = (t: number) => (1 - Math.cos(Math.PI * clamp(t))) / 2

/**
 * The page folded at distance d from its bottom left corner: the flat part still showing its
 * front, and the curled flap showing its back. Fixed commands so SVG can morph between them.
 */
function fold(d: number) {
  const dd = Math.max(d, 0.01)
  const pb: Pt = [L + dd / UX, B] // where the fold meets the bottom edge
  const pl: Pt = [L, B + dd / UY] // where the fold meets the left edge
  const tip: Pt = [L + 2 * dd * UX, B + 2 * dd * UY] // the corner, folded over
  const mid = lerp(pl, pb, 0.5)
  // The crease is a bend, not a sharp line: it bulges a little toward the curl.
  const crease: Pt = [mid[0] + UX * dd * 0.35, mid[1] + UY * dd * 0.35]
  // The flap's edges sag inward like rolled paper.
  const c1 = lerp(lerp(pl, tip, 0.5), mid, 0.3)
  const c2 = lerp(lerp(tip, pb, 0.5), mid, 0.3)
  const flat = `M${L} ${T}H${R}V${B}H${f(pb[0])}Q${pt(crease)} ${pt(pl)}Z`
  const flap = `M${pt(pl)}Q${pt(crease)} ${pt(pb)}Q${pt(c2)} ${pt(tip)}Q${pt(c1)} ${pt(pl)}Z`
  return { flat, flap }
}

/** One frame of the tear, t seconds after it starts. */
function frame(t: number) {
  const peel = smooth(t / PEEL)
  const s = clamp((t - FLY_AT) / FLY)
  // Thrown up and right: fast off the pad, then it drifts, rising first and curving right.
  const go = 1 - (1 - s) ** 2.2
  const lift = 1 - (1 - s) ** 3
  // While it flies the curl keeps fluttering.
  const d = CURL * peel * (1 + 0.18 * Math.sin(Math.PI * 2 * s) * (1 - s))
  return {
    ...fold(d),
    move: `${f(CX + 15 * go)} ${f(CY - 17 * lift)}`,
    spin: f(40 * go + 8 * Math.sin(Math.PI * 3 * s) * (1 - s)),
    // Turning away in 3D: the page narrows as it tilts, and shrinks as it recedes.
    squash: `${f(1 - 0.55 * Math.sin((Math.PI / 2) * go))} ${f(1 - 0.25 * go)}`,
    edge: f(0.7 * clamp(t / 0.1)),
    fade: f(1 - clamp((s - 0.55) / 0.45)),
  }
}

/** Keyframes for one week: still while the page rests, sampled while it tears. */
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
      fontSize="8.5"
      fontWeight="700"
      textAnchor="middle"
      dominantBaseline="central"
    >
      {week}
    </text>
  )
}

/**
 * "4 weeks": a tear-off calendar. Each week's page rests, its corner curls up, and it tears
 * free and tumbles off to the top right, showing the next week: 1, 2, 3, 4, then 1 again.
 * Sampled SVG <animate> keyframes so it runs in Safari; pauses while off screen; a still
 * week 1 under prefers-reduced-motion.
 */
export default function FlipCalendarIcon({ size = 24 }: { size?: number }) {
  const ref = useRef<SVGSVGElement>(null)
  const inView = useInView(ref, { margin: '-20px' })
  const reduce = useReducedMotion()
  const clip = `page-${useId().replace(/:/g, '')}`

  useEffect(() => {
    const svg = ref.current
    if (!svg || reduce) return
    if (inView) svg.unpauseAnimations()
    else svg.pauseAnimations()
  }, [inView, reduce])

  const weeks = Array.from({ length: WEEKS }, (_, w) => w)
  const still = fold(0)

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
        <Digit week={1} />
      ) : (
        <>
          <defs>
            <clipPath id={clip}>
              <path d={still.flat}>
                <animate attributeName="d" values={values('flat')} {...week} />
              </path>
            </clipPath>
          </defs>
          {/* The page underneath is always one week ahead of the page on top. */}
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
              <g>
                <animateTransform attributeName="transform" type="scale" values={values('squash')} {...week} />
                <g transform={`translate(${-CX} ${-CY})`} strokeWidth={1} strokeOpacity={0}>
                  <path d={still.flat} fill={TILE}>
                    <animate attributeName="d" values={values('flat')} {...week} />
                    <animate attributeName="stroke-opacity" values={values('edge')} {...week} />
                  </path>
                  <g clipPath={`url(#${clip})`}>
                    {weeks.map((w) => (
                      <g key={w} opacity={0}>
                        <animate attributeName="opacity" {...showWeek(w, 0)} {...month} />
                        <Digit week={w + 1} />
                      </g>
                    ))}
                  </g>
                  {/* The back of the paper: tile colour with a light shade. */}
                  <path d={still.flap} fill={TILE}>
                    <animate attributeName="d" values={values('flap')} {...week} />
                    <animate attributeName="stroke-opacity" values={values('edge')} {...week} />
                  </path>
                  <path d={still.flap} fill="currentColor" fillOpacity={0.12} stroke="none">
                    <animate attributeName="d" values={values('flap')} {...week} />
                  </path>
                </g>
              </g>
            </g>
          </g>
        </>
      )}
    </svg>
  )
}
