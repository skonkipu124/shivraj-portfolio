import { useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { ease } from './ease'

/** The four sites, as spots in a gentle zig-zag across the lower half of the 24 × 24 grid. */
const SPOTS = [
  [5, 18.5],
  [9.7, 14],
  [14.3, 18.5],
  [19, 14],
] as const
/** Seconds: pin drops in, rests on each spot, hops between them, rests on the last, fades. */
const DROP = 0.4
const REST = 0.35
const HOP = 0.5
const LAST_REST = 0.6
const FADE = 0.4
const DURATION = DROP + REST * 3 + HOP * 3 + LAST_REST + FADE
/** How high each hop arcs, and how far above its first spot the pin drops in from. */
const ARC = 5
const DROP_FROM = 6
/** Pin size relative to the Lucide glyph, and the stroke that keeps it matching the others. */
const PIN_SCALE = 0.55
/** Frames sampled per move; the browser interpolates linearly between them. */
const SAMPLES = 16

/** When the pin lands on each spot. */
const LANDS = SPOTS.map((_, i) => DROP + i * (REST + HOP))
const FADE_START = DURATION - FADE

type Frame = { t: number; x: number; y: number; o: number }

/** Pin keyframes over the whole loop: drop in, hop spot to spot in arcs, fade out. */
function pinTrack() {
  const f: Frame[] = []
  const [x0, y0] = SPOTS[0]
  for (let k = 0; k <= SAMPLES; k++) {
    const e = ease(k / SAMPLES)
    f.push({ t: (DROP * k) / SAMPLES, x: x0, y: y0 - DROP_FROM * (1 - e), o: Math.min(1, (k / SAMPLES) * 2) })
  }
  for (let i = 1; i < SPOTS.length; i++) {
    const [ax, ay] = SPOTS[i - 1]
    const [bx, by] = SPOTS[i]
    const start = LANDS[i] - HOP
    for (let k = 0; k <= SAMPLES; k++) {
      const e = ease(k / SAMPLES)
      f.push({ t: start + (HOP * k) / SAMPLES, x: ax + (bx - ax) * e, y: ay + (by - ay) * e - ARC * Math.sin(Math.PI * e), o: 1 })
    }
  }
  const [xl, yl] = SPOTS[SPOTS.length - 1]
  f.push({ t: FADE_START, x: xl, y: yl, o: 1 })
  f.push({ t: DURATION, x: xl, y: yl, o: 0 })
  // drop repeated instants (a hop's first frame equals the rest before it)
  const kept = f.filter((fr, k) => k === 0 || fr.t > f[k - 1].t + 1e-6)
  return {
    keyTimes: kept.map((fr) => +(fr.t / DURATION).toFixed(5)).join(';'),
    move: kept.map((fr) => `${+fr.x.toFixed(3)} ${+fr.y.toFixed(3)}`).join(';'),
    opacity: kept.map((fr) => +fr.o.toFixed(3)).join(';'),
  }
}
const PIN = pinTrack()

/** A spot fills in just as the pin lands on it and stays filled until the loop fades. */
function fillTrack(i: number) {
  const land = LANDS[i]
  const t = [0, land, land + 0.15, FADE_START, DURATION].map((v) => +(v / DURATION).toFixed(5))
  return { keyTimes: t.join(';'), values: '0;0;1;1;0' }
}

/** The thin line from spot i to spot i + 1 draws itself in during that hop. */
function lineTrack(i: number) {
  const land = LANDS[i + 1]
  const t = [0, land - HOP, land, DURATION].map((v) => +(v / DURATION).toFixed(5))
  return { keyTimes: t.join(';'), values: '1;1;0;0', keySplines: '0 0 1 1;0.8 0 0.2 1;0 0 1 1' }
}
/** Lines and filled spots fade together at the end of the loop. */
const FADE_OUT = { values: '1;1;0', keyTimes: `0;${(FADE_START / DURATION).toFixed(5)};1` }
/** Thinnest line that still reads at icon size, in grid units. */
const LINE_WIDTH = 0.75

const loop = { dur: `${DURATION}s`, repeatCount: 'indefinite' } as const

/** Lucide "map-pin", tip at (12, 22). */
function Pin() {
  return (
    <>
      <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
      <circle cx="12" cy="10" r="3" />
    </>
  )
}

/**
 * "4 sites": a small map pin drops onto the first of four spots, then hops spot to spot in
 * arcs, drawing a thin line behind it and filling each spot in as it lands. On the last spot it rests, then the pin, the line
 * and the filled spots fade and the loop restarts. SVG <animate> so it runs in Safari; pauses while
 * off screen; the plain map pin under prefers-reduced-motion.
 */
export default function HopPinIcon({ size = 24 }: { size?: number }) {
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
        <Pin />
      ) : (
        <>
          <g strokeWidth={LINE_WIDTH}>
            <animate attributeName="opacity" {...FADE_OUT} {...loop} />
            {SPOTS.slice(1).map(([x, y], i) => {
              const line = lineTrack(i)
              const [px, py] = SPOTS[i]
              return (
                <line key={i} x1={px} y1={py} x2={x} y2={y} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1}>
                  <animate attributeName="stroke-dashoffset" calcMode="spline" {...line} {...loop} />
                </line>
              )
            })}
          </g>
          {SPOTS.map(([x, y], i) => {
            const fill = fillTrack(i)
            return (
              <g key={i}>
                {/* unvisited spot: a faint ring */}
                <circle cx={x} cy={y} r={1.4} strokeWidth={1.5} opacity={0.35} />
                {/* visited: filled in */}
                <circle cx={x} cy={y} r={1.6} fill="currentColor" stroke="none" opacity={0}>
                  <animate attributeName="opacity" values={fill.values} keyTimes={fill.keyTimes} {...loop} />
                </circle>
              </g>
            )
          })}
          <g opacity={0}>
            <animate attributeName="opacity" values={PIN.opacity} keyTimes={PIN.keyTimes} {...loop} />
            <g>
              <animateTransform attributeName="transform" type="translate" values={PIN.move} keyTimes={PIN.keyTimes} {...loop} />
              {/* scale the glyph around its tip so the tip sits on the spot */}
              <g transform={`scale(${PIN_SCALE}) translate(-12 -22)`} strokeWidth={2 / PIN_SCALE}>
                <Pin />
              </g>
            </g>
          </g>
        </>
      )}
    </svg>
  )
}
