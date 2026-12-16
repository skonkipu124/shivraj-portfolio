import { useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'

/** Delay between each circle starting its move, in seconds: 80 ms reads as a visible ripple. */
const STAGGER = 0.08
/** One full cycle: move in, hold as one circle, move back out, hold as four. */
const DURATION = 3.2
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
// out → in → hold in → out → hold out
const KEY_TIMES = '0;0.35;0.5;0.85;1'
/** Ease-in-out ("easy ease") on every segment. */
const SPLINES = Array(4).fill('0.42 0 0.58 1').join(';')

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
