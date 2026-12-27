import { useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { usePaused } from '../../lib/pause'

/** Seconds for each beat of the loop. */
const BEATS = {
  stress: 1.4, // two people shake under scribbles
  merge: 0.7, // they slide together into one person
  glasses: 0.45, // glasses drop onto the face
  laptop: 0.45, // a laptop comes up in front
  work: 1.8, // small nods while typing
  pack: 0.4, // glasses and laptop leave
  split: 0.7, // back to two people
}
type Beat = keyof typeof BEATS
const DURATION = Object.values(BEATS).reduce((a, b) => a + b, 0)
/** Start time of each beat. */
const AT = (() => {
  let t = 0
  const at = {} as Record<Beat, number>
  for (const k of Object.keys(BEATS) as Beat[]) {
    at[k] = t
    t += BEATS[k]
  }
  return at
})()
const end = (b: Beat) => AT[b] + BEATS[b]

const EASE = '0.8 0 0.2 1'
const LINEAR = '0 0 1 1'
type Frame = [time: number, value: string | number]

/** Keyframes as [time, value] pairs → keyTimes / values / keySplines (eased between changes). */
function track(frames: Frame[]) {
  const all: Frame[] = [[0, frames[0][1]], ...frames, [DURATION, frames[frames.length - 1][1]]]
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

/** `pair` while there are two people, `solo` while there is one. */
const pairToSolo = (pair: string | number, solo: string | number) =>
  track([
    [AT.merge, pair],
    [end('merge'), solo],
    [AT.split, solo],
    [end('split'), pair],
  ])

/** How far each person stands from the middle, and how small they are, while there are two. */
const SIDE = 6
const SMALL = 0.6
const SCALE = pairToSolo(SMALL, 1)
/** Keeps the outline the same weight while a person is drawn small. */
const STROKE = pairToSolo(2.9, 2)
/** The head grows a little to make room for the glasses. */
const HEAD_R = 5
const HEAD = pairToSolo(4, HEAD_R)

/** The nervous shake, then the slide to the middle and back. */
const SHAKE = 0.45
const STEP = 0.08
const place = (dir: -1 | 1) => {
  const x = dir * SIDE
  const shakes: Frame[] = []
  const n = Math.floor((BEATS.stress - 0.2) / STEP)
  for (let k = 1; k < n; k++) shakes.push([k * STEP, `${+(x + (k % 2 ? SHAKE : -SHAKE)).toFixed(2)} 0`])
  return track([[0, `${x} 0`], ...shakes, [n * STEP, `${x} 0`], [AT.merge, `${x} 0`], [end('merge'), '0 0'], [AT.split, '0 0'], [end('split'), `${x} 0`]])
}
const LEFT = place(-1)
const RIGHT = place(1)

/** Scribbles over the two heads: gone before they merge, back once they have split. */
const SCRIBBLE = track([
  [AT.merge - 0.15, 1],
  [AT.merge + 0.1, 0],
  [end('split') - 0.15, 0],
  [DURATION, 1],
])
/** The right person is only needed while there are two. */
const SECOND = track([
  [end('merge') - 0.05, 1],
  [end('merge'), 0],
  [AT.split, 0],
  [AT.split + 0.05, 1],
])
const GLASSES_Y = track([
  [AT.glasses, '0 -6'],
  [AT.glasses + 0.3, '0 0.6'],
  [end('glasses'), '0 0'],
  [AT.pack, '0 0'],
  [end('pack'), '0 -6'],
])
const GLASSES_ON = track([
  [AT.glasses, 0],
  [AT.glasses + 0.15, 1],
  [end('pack') - 0.15, 1],
  [end('pack'), 0],
])
const atDesk = (away: string | number, there: string | number) =>
  track([
    [AT.laptop, away],
    [end('laptop'), there],
    [AT.pack, there],
    [end('pack'), away],
  ])
const LAPTOP_Y = atDesk('0 5', '0 0')
const LAPTOP_ON = atDesk(0, 1)
const BODY_ON = atDesk(1, 0)
const NOD = track(
  [0, 1, 2].flatMap((k): Frame[] => {
    const t = AT.work + 0.15 + k * 0.5
    return [
      [t, '0 0'],
      [t + 0.2, '0 0.7'],
      [t + 0.4, '0 0'],
    ]
  }),
)

/** Filled with the tile colour so whoever is in front hides what is behind. */
const TILE = { fill: 'rgb(var(--c-teal-tint))' }

function Person({ x }: { x: typeof LEFT }) {
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" {...x} />
      <g transform="translate(12 21)">
        <g>
          <animateTransform attributeName="transform" type="scale" {...SCALE} />
          <g transform="translate(-12 -21)" strokeWidth={2.9} style={TILE}>
            <animate attributeName="stroke-width" {...STROKE} />
            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2">
              <animate attributeName="opacity" {...BODY_ON} />
            </path>
            <g>
              <animateTransform attributeName="transform" type="translate" {...NOD} />
              <circle cx="12" cy="7" r="4">
                <animate attributeName="r" {...HEAD} />
              </circle>
            </g>
          </g>
        </g>
      </g>
    </g>
  )
}

function Glasses() {
  return (
    <g strokeWidth={1.3}>
      <circle cx="9.6" cy="7" r="1.8" />
      <circle cx="14.4" cy="7" r="1.8" />
      <path d="M11.4 7h1.2" />
    </g>
  )
}

function Laptop() {
  return (
    <g>
      <rect x="5.5" y="15" width="13" height="6" rx="1.2" style={TILE} />
      <path d="M3 21.5h18" />
    </g>
  )
}

/**
 * "2 → 1 people": two people stand side by side, shaking under stress scribbles. They slide
 * together into one calm person, who puts on glasses and works at a laptop, then the loop
 * starts again. Drawn in the Lucide "user" style. SVG <animate> so it runs in Safari; pauses
 * while off screen; the one person at work, still, under prefers-reduced-motion.
 */
export default function TwoToOneIcon({ size = 24 }: { size?: number }) {
  const ref = useRef<SVGSVGElement>(null)
  const inView = useInView(ref, { margin: '-20px' })
  const paused = usePaused()
  const reduce = !!useReducedMotion()

  useEffect(() => {
    const svg = ref.current
    if (!svg || reduce) return
    if (inView && !paused) svg.unpauseAnimations()
    else svg.pauseAnimations()
  }, [inView, paused, reduce])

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
          <circle cx="12" cy="7" r={HEAD_R} />
          <Glasses />
          <Laptop />
        </>
      ) : (
        <>
          <g strokeWidth={1.5}>
            <animate attributeName="opacity" {...SCRIBBLE} />
            {[12 - SIDE, 12 + SIDE].map((x) => (
              <path key={x} d={`M${x - 3} 6l2-3 2 3 2-3`} />
            ))}
          </g>
          <g>
            <animate attributeName="opacity" {...SECOND} />
            <Person x={RIGHT} />
          </g>
          <Person x={LEFT} />
          <g opacity={0}>
            <animate attributeName="opacity" {...GLASSES_ON} />
            <g>
              <animateTransform attributeName="transform" type="translate" {...GLASSES_Y} />
              <g>
                <animateTransform attributeName="transform" type="translate" {...NOD} />
                <Glasses />
              </g>
            </g>
          </g>
          <g opacity={0}>
            <animate attributeName="opacity" {...LAPTOP_ON} />
            <g>
              <animateTransform attributeName="transform" type="translate" {...LAPTOP_Y} />
              <Laptop />
            </g>
          </g>
        </>
      )}
    </svg>
  )
}
