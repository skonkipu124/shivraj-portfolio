import { useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { usePaused } from '../../lib/pause'

/** Delay between each circle starting its move, in seconds: 80 ms reads as a visible ripple. */
const STAGGER = 0.08
/** Seconds for each phase: merge, hold as one circle, expand, hold as four. */
const MERGE = 0.6
const HOLD_MERGED = 0.6
const EXPAND = 0.6
const HOLD_APART = 0.6
const DURATION = MERGE + HOLD_MERGED + EXPAND + HOLD_APART
const CENTER = 12
const SMALL_R = 2.6
const MERGED_R = 4.6
/** Four corners of a square, in the 24 × 24 grid the Lucide icons use. */
const CORNERS = [
  [5.5, 5.5],
  [18.5, 5.5],
  [18.5, 18.5],
  [5.5, 18.5],
] as const
// apart → merged → hold merged → apart → hold apart
const KEY_TIMES = [0, MERGE, MERGE + HOLD_MERGED, MERGE + HOLD_MERGED + EXPAND, DURATION]
  .map((t) => +(t / DURATION).toFixed(4))
  .join(';')
/** Easing cubic-bezier(0.8, 0, 0.2, 1) on every segment. */
const SPLINES = Array(4).fill('0.8 0 0.2 1').join(';')

/**
 * "4 → 1 channels unified": four small circles on the corners of a square ease in and
 * merge into one slightly larger circle, then ease back out, on a loop. Drawn with the same
 * stroke style as the Lucide icons beside it.
 *
 * Animated with SVG <animate> rather than Framer Motion: Framer animates cx/cy/r as CSS
 * properties, which Safari (and so every iPhone browser) ignores. Pauses while off screen;
 * static under prefers-reduced-motion.
 */
export default function MergeCirclesIcon({ size = 24 }: { size?: number }) {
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
      aria-hidden
    >
      {CORNERS.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={SMALL_R}>
          {!reduce &&
            (
              [
                ['cx', `${x};${CENTER};${CENTER};${x};${x}`],
                ['cy', `${y};${CENTER};${CENTER};${y};${y}`],
                ['r', `${SMALL_R};${MERGED_R};${MERGED_R};${SMALL_R};${SMALL_R}`],
              ] as const
            ).map(([attr, values]) => (
              <animate
                key={attr}
                attributeName={attr}
                values={values}
                keyTimes={KEY_TIMES}
                keySplines={SPLINES}
                calcMode="spline"
                dur={`${DURATION}s`}
                begin={`${i * STAGGER}s`}
                repeatCount="indefinite"
              />
            ))}
        </circle>
      ))}
    </svg>
  )
}
