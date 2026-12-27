import { RefreshCw } from 'lucide-react'
import { useInView, useReducedMotion } from 'framer-motion'
import { useRef } from 'react'

/** Seconds for one turn plus rest; the turn takes the first half (see the keyframes in index.css).
 * The glyph looks the same after 180°, so the loop reads as endless. */
const LOOP = 1.2

/**
 * "Daily": the refresh arrows turn 180° with the work cards' easing, rest, and turn again, on a
 * loop. A CSS transform on the wrapper (works in Safari); pauses while off screen; still under
 * prefers-reduced-motion.
 */
export default function CycleIcon({ size = 24 }: { size?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { margin: '-20px' })
  const reduce = useReducedMotion()
  return (
    <span
      ref={ref}
      className="icon-loop inline-flex"
      style={
        reduce
          ? undefined
          : {
              animation: `icon-half-turn ${LOOP}s cubic-bezier(0.8, 0, 0.2, 1) infinite`,
              animationPlayState: inView ? 'running' : 'paused',
            }
      }
    >
      <RefreshCw size={size} />
    </span>
  )
}
