import type { LucideIcon } from 'lucide-react'
import { useInView, useReducedMotion } from 'framer-motion'
import { useRef } from 'react'

/**
 * Wraps a Lucide icon in a small tilt that repeats after a rest (see "icon-nudge" in index.css),
 * so it sits with the other animated work card icons. Pauses while off screen; still under
 * prefers-reduced-motion.
 */
export default function NudgeIcon({ Icon, size = 24 }: { Icon: LucideIcon; size?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { margin: '-20px' })
  const reduce = useReducedMotion()
  return (
    <span
      ref={ref}
      className="icon-loop inline-flex"
      style={reduce ? undefined : { animation: 'icon-nudge 2.4s cubic-bezier(0.8, 0, 0.2, 1) infinite', animationPlayState: inView ? 'running' : 'paused' }}
    >
      <Icon size={size} />
    </span>
  )
}
