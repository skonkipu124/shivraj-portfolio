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

/** Rotate a closed outline so it starts at the point nearest `to`; matching starts keep morphs from twisting. */
function startNear(pts: Pt[], to: Pt): Pt[] {
  let best = 0
  pts.forEach(([x, y], k) => {
    const [bx, by] = pts[best]
    if (Math.hypot(x - to[0], y - to[1]) < Math.hypot(bx - to[0], by - to[1])) best = k
  })
  return [...pts.slice(best), ...pts.slice(0, best)]
}

/** Light bulb: round top over a narrowing neck, as in Lucide's "lightbulb". */
const NECK = Math.acos(-0.45) // where the round top meets the neck
const BULB = resample([[9.6, 16.5], ...arc(12, 8.5, 6, NECK, 2 * Math.PI + (Math.PI - NECK), 48), [14.4, 16.5]], N)

/** A speech bubble: rounded box (left, top, right, bottom) with a tail at the lower left or right. */
function bubble(l: number, t: number, r: number, b: number, tail: 'left' | 'right'): Pt[] {
  const c = 2.5
  const corners: Pt[] = [
    ...arc(l + c, b - c, c, Q, 2 * Q),
    ...arc(l + c, t + c, c, 2 * Q, 3 * Q),
    ...arc(r - c, t + c, c, 3 * Q, 4 * Q),
    ...arc(r - c, b - c, c, 0, Q),
  ]
  // clockwise from the bottom-left corner; the bottom edge runs right → left at the end
  const tailPts: Pt[] = tail === 'left' ? [[l + 7, b], [l + 2.5, b + 3.5], [l + 3.5, b]] : [[r - 3.5, b], [r - 2.5, b + 3.5], [r - 7, b]]
  return startNear(resample([...corners, ...tailPts], N), BULB[0])
}
/** The first bubble, up and left; the reply, down and right, tucked under it. */
const FIRST_D = toPath(bubble(2, 3, 14.5, 11.5, 'left'))
const REPLY_D = toPath(bubble(9.5, 9.5, 22, 17.5, 'right'))
const BULB_D = toPath(BULB)

/** Seconds for each beat of the loop. */
const BEATS = {
  pop: 0.35, // the first bubble gives a small pop
  type: 1, // dots type in the first bubble
  emerge: 0.6, // the reply slides out from behind it
  reply: 1, // dots type in the reply
  toBulb: 0.6, // both become one bulb
  lightOn: 0.3,
  lit: 0.6,
  lightOff: 0.3,
  toBubble: 0.6, // the bulb becomes the first bubble again
  rest: 0.3,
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

const FIRST = track([
  [AT.toBulb, FIRST_D],
  [AT.toBulb + BEATS.toBulb, BULB_D],
  [AT.toBubble, BULB_D],
  [AT.toBubble + BEATS.toBubble, FIRST_D],
])
/** The reply starts hidden behind the first bubble, slides out, then joins the bulb. */
const REPLY = track([
  [AT.emerge, FIRST_D],
  [AT.emerge + BEATS.emerge, REPLY_D],
  [AT.toBulb, REPLY_D],
  [AT.toBulb + BEATS.toBulb, BULB_D],
  [AT.toBubble, BULB_D],
  [AT.toBubble + BEATS.toBubble, FIRST_D],
])
const POP = track([
  [0, 1],
  [0.175, 1.08],
  [0.35, 1],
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
/** Typing dots in a bubble: each appears in turn, they bounce once together, then clear. */
type Dots = { cx: number; cy: number; from: number; to: number }
const FIRST_DOTS: Dots = { cx: 8.25, cy: 7.25, from: AT.type, to: AT.emerge }
const REPLY_DOTS: Dots = { cx: 15.75, cy: 13.5, from: AT.reply, to: AT.toBulb }
const DOT_GAP = 3
const dotFade = ({ from, to }: Dots, i: number) =>
  track([
    [from + i * 0.18, 0],
    [from + i * 0.18 + 0.15, 1],
    [to - 0.2, 1],
    [to, 0],
  ])
const dotBounce = ({ from }: Dots, i: number) => {
  const t = from + 0.6 + i * 0.08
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
/** Bubbles are filled with the tile colour so the front one hides the one behind. */
const TILE = { fill: 'rgb(var(--c-teal-tint))' }

/**
 * "11 interviews": discussions turn into an idea. A speech bubble pops and dots type in, a reply
 * bubble slides out from behind it and types too, then both flow together into one light bulb that lights up (soft fill
 * and rays), dims, and flows back into the first bubble. Every outline is resampled to the
 * same number of points so SVG can morph between them. SVG <animate> so it runs in Safari;
 * pauses while off screen; the two still bubbles under prefers-reduced-motion.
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
          <path d={REPLY_D} style={TILE} />
          <path d={FIRST_D} style={TILE} />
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
              <path d={FIRST_D} style={TILE}>
                <animate attributeName="d" {...REPLY} />
              </path>
              <path d={FIRST_D} style={TILE}>
                <animate attributeName="d" {...FIRST} />
              </path>
              {[FIRST_DOTS, REPLY_DOTS].map((d) =>
                [-1, 0, 1].map((k, i) => (
                  <circle key={`${d.cx}-${k}`} cx={d.cx + k * DOT_GAP} cy={d.cy} r={0.9} fill="currentColor" stroke="none" opacity={0}>
                    <animate attributeName="opacity" {...dotFade(d, i)} />
                    <animateTransform attributeName="transform" type="translate" {...dotBounce(d, i)} />
                  </circle>
                )),
              )}
              <path d={BULB_D} fill="currentColor" stroke="none" fillOpacity={0}>
                <animate attributeName="fill-opacity" {...GLOW} />
              </path>
              <g opacity={0}>
                <animate attributeName="opacity" {...BASE} />
                <path d="M9.5 19h5M10.5 21.5h3" />
              </g>
            </g>
          </g>
        </g>
      )}
    </svg>
  )
}
