import { useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'

/** Same rhythm as the "4 → 1" icon: 80 ms stagger, 0.6 s moves and holds, the same easing. */
const STAGGER = 0.08
const MOVE = 0.6
const HOLD = 0.6
const COUNT = 5
/** Gap between arrows once they've stacked, in the 24 × 24 Lucide grid. */
const GAP = 5
/** Each arrow starts at this x, outside the round tile on the left. */
const ENTER_X = -20
/** The stacked group leaves as one piece: every arrow shifts right by the same amount,
 * far enough that the last one clears the tile. */
const EXIT_SHIFT = 40
const ALL_IN = (COUNT - 1) * STAGGER + MOVE
const DURATION = ALL_IN + HOLD + MOVE + HOLD
const EASE = '0.8 0 0.2 1'

/** Where each arrow settles: the first one in travels to the front (right). */
const slotX = (i: number) => 12 + (COUNT - 1 - i - (COUNT - 1) / 2) * GAP

function track(i: number) {
  const slot = slotX(i)
  const from = ENTER_X - slot
  const to = EXIT_SHIFT
  // wait → enter → wait for the rest → hold stacked → exit together → stay off screen
  const frames: [number, number][] = [
    [0, from],
    [i * STAGGER, from],
    [i * STAGGER + MOVE, 0],
    [ALL_IN, 0],
    [ALL_IN + HOLD, 0],
    [ALL_IN + HOLD + MOVE, to],
    [DURATION, to],
  ]
  // drop zero-length steps (the first arrow has no wait)
  const kept = frames.filter((f, k) => k === 0 || f[0] > frames[k - 1][0])
  return {
    values: kept.map(([, x]) => `${x} 0`).join(';'),
    keyTimes: kept.map(([t]) => +(t / DURATION).toFixed(4)).join(';'),
    keySplines: Array(kept.length - 1).fill(EASE).join(';'),
  }
}

/**
 * "5 stages": five chevrons slide in from the left one after another, stack up in the middle
 * of the round tile, then move off to the right together, on a loop. The tile clips them, so
 * they appear to pass through the circle. SVG <animate> so it runs in Safari; pauses while
 * off screen; a still row of five under prefers-reduced-motion.
 */
export default function StageArrowsIcon({ size = 24 }: { size?: number }) {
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
      {Array.from({ length: COUNT }, (_, i) => {
        const x = slotX(i)
        const t = track(i)
        return (
          <g key={i}>
            <path d={`M${x - 1.75} 8.25l3.5 3.75-3.5 3.75`} />
            {!reduce && (
              <animateTransform
                attributeName="transform"
                type="translate"
                values={t.values}
                keyTimes={t.keyTimes}
                keySplines={t.keySplines}
                calcMode="spline"
                dur={`${DURATION}s`}
                repeatCount="indefinite"
              />
            )}
          </g>
        )
      })}
    </svg>
  )
}
