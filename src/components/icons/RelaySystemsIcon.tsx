import { useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { ease } from './ease'

/** Three systems as boxes in a triangle, in the 24 × 24 Lucide grid. */
const BOX = 6
const CENTERS = [
  [4.5, 6],
  [19.5, 6],
  [12, 19],
] as const
/** Straight connectors from each box's edge to the next box's edge, the last one back to the first. */
const LEGS = CENTERS.map(([ax, ay], i) => {
  const [bx, by] = CENTERS[(i + 1) % CENTERS.length]
  const dx = bx - ax
  const dy = by - ay
  const clip = BOX / 2 / Math.max(Math.abs(dx), Math.abs(dy)) // fraction of the way that lies inside a box
  return [
    [ax + dx * clip, ay + dy * clip],
    [bx - dx * clip, by - dy * clip],
  ] as const
})
/** Seconds: the first box sends, the dot travels a leg, the next box pulses as it arrives. */
const PULSE = 0.3
const TRAVEL = 0.6
/** When each leg starts (the dot leaves just before the sending pulse ends). */
const LEG_START = LEGS.map((_, i) => PULSE * 0.7 + i * (TRAVEL + PULSE))
/** The loop ends the moment the dot gets back to the first box, so it never stops. */
const DURATION = LEG_START[LEGS.length - 1] + TRAVEL
/** When each box pulses as the dot arrives; the first box's arrival is the loop's start. */
const PULSE_AT = [0, ...LEG_START.slice(0, -1).map((s) => s + TRAVEL)]
const SAMPLES = 16

/** Point at distance d along a polyline. */
function along(pts: readonly (readonly [number, number])[], d: number) {
  for (let k = 1; k < pts.length; k++) {
    const [ax, ay] = pts[k - 1]
    const [bx, by] = pts[k]
    const len = Math.hypot(bx - ax, by - ay)
    if (d <= len || k === pts.length - 1) {
      const u = len ? Math.min(1, d / len) : 0
      return [ax + (bx - ax) * u, ay + (by - ay) * u]
    }
    d -= len
  }
  return pts[pts.length - 1]
}
const legLength = (pts: readonly (readonly [number, number])[]) =>
  pts.slice(1).reduce((sum, [x, y], k) => sum + Math.hypot(x - pts[k][0], y - pts[k][1]), 0)

/** The dot's position and visibility over the whole loop. */
function dotTrack() {
  const f: { t: number; x: number; y: number; o: number }[] = []
  const [sx, sy] = LEGS[0][0]
  f.push({ t: 0, x: sx, y: sy, o: 0 })
  LEGS.forEach((pts, i) => {
    const len = legLength(pts)
    for (let k = 0; k <= SAMPLES; k++) {
      const [x, y] = along(pts, len * ease(k / SAMPLES))
      // fade in as it leaves a box, out as it enters the next
      const o = k === 0 || k === SAMPLES ? 0 : 1
      f.push({ t: LEG_START[i] + (TRAVEL * k) / SAMPLES, x, y, o })
    }
  })
  const kept = f.filter((fr, k) => k === 0 || fr.t > f[k - 1].t + 1e-6)
  return {
    keyTimes: kept.map((fr) => +(fr.t / DURATION).toFixed(5)).join(';'),
    move: kept.map((fr) => `${+fr.x.toFixed(3)} ${+fr.y.toFixed(3)}`).join(';'),
    opacity: kept.map((fr) => fr.o).join(';'),
  }
}
const DOT = dotTrack()

/** A box's fill flashes in and out once. */
function pulseTrack(i: number) {
  const at = PULSE_AT[i]
  const t = [0, at, at + PULSE / 2, at + PULSE, DURATION].map((v) => +(v / DURATION).toFixed(5))
  const kept = t.filter((v, k) => k === 0 || v > t[k - 1])
  const values = ['0', '0', '0.45', '0', '0'].slice(5 - kept.length)
  return { keyTimes: kept.join(';'), values: values.join(';') }
}

const loop = { dur: `${DURATION}s`, repeatCount: 'indefinite' } as const

/**
 * "3 systems": three boxes in a triangle, linked by connectors. A small dot travels
 * from the first box to the second, the third and back to the first, round and round, and
 * each box gives a quick pulse as the dot arrives. Same easing as the other work card icons. SVG
 * animation so it runs in Safari; pauses while off screen; still under prefers-reduced-motion.
 */
export default function RelaySystemsIcon({ size = 24 }: { size?: number }) {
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
      {LEGS.map((pts, i) => (
        <path key={i} d={`M${pts.map(([x, y]) => `${x} ${y}`).join("L")}`} strokeWidth={1} opacity={0.45} />
      ))}
      {CENTERS.map(([x, y], i) => {
        const pulse = pulseTrack(i)
        return (
          <rect key={i} x={x - BOX / 2} y={y - BOX / 2} width={BOX} height={BOX} rx={1.5} fill="currentColor" fillOpacity={0}>
            {!reduce && <animate attributeName="fill-opacity" values={pulse.values} keyTimes={pulse.keyTimes} {...loop} />}
          </rect>
        )
      })}
      {!reduce && (
        <circle r={1.8} fill="currentColor" stroke="none" opacity={0}>
          <animate attributeName="opacity" values={DOT.opacity} keyTimes={DOT.keyTimes} {...loop} />
          <animateTransform attributeName="transform" type="translate" values={DOT.move} keyTimes={DOT.keyTimes} {...loop} />
        </circle>
      )}
    </svg>
  )
}
