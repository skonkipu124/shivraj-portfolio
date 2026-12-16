import { useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'

type Pt = [number, number]

/** Points along a quarter-circle-ish arc, angle in radians (y points down, as in SVG). */
function arc(cx: number, cy: number, r: number, from: number, to: number, steps = 24): Pt[] {
  return Array.from({ length: steps + 1 }, (_, k) => {
    const a = from + ((to - from) * k) / steps
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
  })
}

/** Resample a closed outline to n points evenly spaced along its length. */
function resample(pts: Pt[], n: number): Pt[] {
  const ring = [...pts, pts[0]]
  const seg = ring.slice(1).map((p, k) => Math.hypot(p[0] - ring[k][0], p[1] - ring[k][1]))
  const total = seg.reduce((a, b) => a + b, 0)
  const out: Pt[] = []
  let k = 0
  let walked = 0
  for (let i = 0; i < n; i++) {
    const target = (total * i) / n
    while (walked + seg[k] < target) walked += seg[k++]
    const u = seg[k] ? (target - walked) / seg[k] : 0
    out.push([ring[k][0] + (ring[k + 1][0] - ring[k][0]) * u, ring[k][1] + (ring[k + 1][1] - ring[k][1]) * u])
  }
  return out
}

const toPath = (pts: Pt[]) => `M${pts.map(([x, y]) => `${+x.toFixed(2)} ${+y.toFixed(2)}`).join('L')}Z`
const N = 72
const Q = Math.PI / 2

/**
 * Speech bubble: rounded box with a tail at the lower left. Both outlines start at their lowest
 * left point and run the same way round, so each point has a partner to morph to.
 */
const BUBBLE = resample(
  [
    [6, 20.5], // tail tip
    [7, 16],
    ...arc(6, 13, 3, Q, 2 * Q), // bottom-left corner
    ...arc(6, 7, 3, 2 * Q, 3 * Q), // top-left
    ...arc(18, 7, 3, 3 * Q, 4 * Q), // top-right
    ...arc(18, 13, 3, 0, Q), // bottom-right
    [10.5, 16],
  ],
  N,
)
/** Light bulb: round top over a narrowing neck, as in Lucide's "lightbulb". */
const NECK = Math.acos(-0.45) // where the round top meets the neck
const BULB = resample(
  [
    [9.6, 16.5],
    ...arc(12, 8.5, 6, NECK, 2 * Math.PI + (Math.PI - NECK), 48),
    [14.4, 16.5],
  ],
  N,
)
const BUBBLE_D = toPath(BUBBLE)
const BULB_D = toPath(BULB)

/** Seconds for each beat of the loop. */
const BEATS = {
  pop: 0.35, // bubble gives a small pop
  type: 1.1, // dots type in
  toBulb: 0.6, // dots go, bubble becomes a bulb
  lightOn: 0.3,
  lit: 0.6,
  lightOff: 0.3,
  toBubble: 0.6,
  rest: 0.5,
}
const DURATION = Object.values(BEATS).reduce((a, b) => a + b, 0)
/** Start time of each beat. */
const AT = (() => {
  let t = 0
  const at = {} as Record<keyof typeof BEATS, number>
  for (const k of Object.keys(BEATS) as (keyof typeof BEATS)[]) {
    at[k] = t
    t += BEATS[k]
  }
  return at
})()
const EASE = '0.8 0 0.2 1'
const LINEAR = '0 0 1 1'

/** Keyframes as [time, value] pairs → keyTimes / values / keySplines (eased between changes). */
function track(frames: [number, string | number][]) {
  const all: [number, string | number][] = [[0, frames[0][1]], ...frames, [DURATION, frames[frames.length - 1][1]]]
  const kept = all.filter(([t], k) => k === 0 || t > all[k - 1][0] + 1e-6)
  return {
    keyTimes: kept.map(([t]) => +(t / DURATION).toFixed(5)).join(';'),
    values: kept.map(([, v]) => v).join(';'),
    keySplines: kept
      .slice(1)
      .map(([, v], k) => (v === kept[k][1] ? LINEAR : EASE))
      .join(';'),
    calcMode: 'spline' as const,
    dur: `${DURATION}s`,
    repeatCount: 'indefinite' as const,
  }
}

const SHAPE = track([
  [AT.toBulb, BUBBLE_D],
  [AT.toBulb + BEATS.toBulb, BULB_D],
  [AT.toBubble, BULB_D],
  [AT.toBubble + BEATS.toBubble, BUBBLE_D],
])
const POP = track([
  [0, 1],
  [BEATS.pop / 2, 1.08],
  [BEATS.pop, 1],
])
/** The glow: the bulb fills faintly and rays appear while it's lit. */
const GLOW = track([
  [AT.lightOn, 0],
  [AT.lightOn + BEATS.lightOn, 0.3],
  [AT.lightOff, 0.3],
  [AT.lightOff + BEATS.lightOff, 0],
])
const RAYS = track([
  [AT.lightOn, 0],
  [AT.lightOn + BEATS.lightOn, 1],
  [AT.lightOff, 1],
  [AT.lightOff + BEATS.lightOff, 0],
])
/** The bulb's base lines come in with the bulb and leave with it. */
const BASE = track([
  [AT.toBulb + BEATS.toBulb * 0.5, 0],
  [AT.toBulb + BEATS.toBulb, 1],
  [AT.toBubble, 1],
  [AT.toBubble + BEATS.toBubble * 0.5, 0],
])
/** Typing dots: each appears in turn, they bounce once together, then clear before the morph. */
const DOT_X = [8.5, 12, 15.5]
const dot = (i: number) =>
  track([
    [AT.type + i * 0.18, 0],
    [AT.type + i * 0.18 + 0.15, 1],
    [AT.toBulb - 0.05, 1],
    [AT.toBulb + 0.15, 0],
  ])
const bounce = (i: number) => {
  const t = AT.type + 0.6 + i * 0.08
  return track([
    [t, '0 0'],
    [t + 0.15, '0 -1.2'],
    [t + 0.3, '0 0'],
  ])
}
/** Short rays around the top of the bulb. */
const RAY_LINES = [-150, -115, -90, -65, -30].map((deg) => {
  const a = (deg * Math.PI) / 180
  const [cx, cy] = [12, 8.5]
  return [cx + 8 * Math.cos(a), cy + 8 * Math.sin(a), cx + 9.8 * Math.cos(a), cy + 9.8 * Math.sin(a)].map((v) => +v.toFixed(2))
})

/**
 * "11 interviews": a speech bubble pops, three dots type in, then the dots clear and the
 * bubble morphs into a light bulb that lights up (soft fill and rays), dims, and morphs back
 * into the bubble. Both outlines are sampled to the same number of points so SVG can morph
 * one into the other. SVG <animate> so it runs in Safari; pauses while off screen; a still
 * bubble with dots under prefers-reduced-motion.
 */
export default function IdeaBubbleIcon({ size = 24 }: { size?: number }) {
  const ref = useRef<SVGSVGElement>(null)
  const inView = useInView(ref, { margin: '-20px' })
  const reduce = useReducedMotion()

  useEffect(() => {
    const svg = ref.current
    if (!svg || reduce) return
    if (inView) svg.unpauseAnimations()
    else svg.pauseAnimations()
  }, [inView, reduce])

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
      {reduce ? (
        <>
          <path d={BUBBLE_D} />
          {DOT_X.map((x) => (
            <circle key={x} cx={x} cy={10} r={1} fill="currentColor" stroke="none" />
          ))}
        </>
      ) : (
        <g transform="translate(12 12)">
          <g>
            <animateTransform attributeName="transform" type="scale" {...POP} />
            <g transform="translate(-12 -12)">
              <g strokeWidth={1.5} opacity={0}>
                <animate attributeName="opacity" {...RAYS} />
                {RAY_LINES.map(([x1, y1, x2, y2], i) => (
                  <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />
                ))}
              </g>
              <path d={BUBBLE_D} fill="currentColor" fillOpacity={0}>
                <animate attributeName="d" {...SHAPE} />
                <animate attributeName="fill-opacity" {...GLOW} />
              </path>
              <g opacity={0}>
                <animate attributeName="opacity" {...BASE} />
                <path d="M9.5 19h5M10.5 21.5h3" />
              </g>
              {DOT_X.map((x, i) => (
                <circle key={x} cx={x} cy={10} r={1} fill="currentColor" stroke="none" opacity={0}>
                  <animate attributeName="opacity" {...dot(i)} />
                  <animateTransform attributeName="transform" type="translate" {...bounce(i)} />
                </circle>
              ))}
            </g>
          </g>
        </g>
      )}
    </svg>
  )
}
