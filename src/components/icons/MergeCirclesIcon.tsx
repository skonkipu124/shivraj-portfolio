import { motion, useInView, useReducedMotion } from 'framer-motion'
import { useRef } from 'react'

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
const TIMES = [0, 0.35, 0.5, 0.85, 1]

/**
 * "4 → 1 channels unified": four small circles on the corners of a square ease in and
 * merge into one slightly larger circle, then ease back out, on a loop. Drawn with the same
 * stroke style as the Lucide icons beside it. Plays only while on screen; static under
 * prefers-reduced-motion.
 */
export default function MergeCirclesIcon({ size = 24 }: { size?: number }) {
  const ref = useRef<SVGSVGElement>(null)
  const inView = useInView(ref, { margin: '-20px' })
  const reduce = useReducedMotion()
  const play = inView && !reduce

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
        <motion.circle
          key={i}
          initial={false}
          cx={x}
          cy={y}
          r={SMALL_R}
          animate={
            play
              ? { cx: [x, CENTER, CENTER, x, x], cy: [y, CENTER, CENTER, y, y], r: [SMALL_R, MERGED_R, MERGED_R, SMALL_R, SMALL_R] }
              : { cx: x, cy: y, r: SMALL_R }
          }
          transition={
            play
              ? { duration: DURATION, times: TIMES, ease: 'easeInOut', repeat: Infinity, delay: i * STAGGER }
              : { duration: 0.4, ease: 'easeInOut' }
          }
        />
      ))}
    </svg>
  )
}
