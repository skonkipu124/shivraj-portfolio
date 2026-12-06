import { motion, type HTMLMotionProps } from 'framer-motion'

export const EASE = [0.22, 1, 0.36, 1] as const
export const VIEWPORT = { once: true, margin: '-60px' } as const

type RevealProps = HTMLMotionProps<'div'> & { delay?: number; y?: number }

/** Calm fade-up as the block enters the viewport. Honors prefers-reduced-motion via <MotionConfig>. */
export function Reveal({ delay = 0, y = 14, children, ...rest }: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.45, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </motion.div>
  )
}
