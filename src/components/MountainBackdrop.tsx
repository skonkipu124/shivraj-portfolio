import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import mountainsDark from '../assets/backdrop/mountains-dark.gif'
import mountainsLight from '../assets/backdrop/mountains-light.gif'

/**
 * Hero background art: line-drawn mountains with falling stars (looping GIF, transparent sky).
 * Drifts at a slower rate than the page while scrolling for a parallax effect.
 * One GIF per theme; the parallax is off when the user prefers reduced motion.
 */
export default function MountainBackdrop() {
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 900], [0, reduce ? 0 : 320])
  const img = 'absolute bottom-0 left-1/2 w-full min-w-[720px] max-w-none -translate-x-1/2 select-none'
  return (
    <div className="pointer-events-none absolute inset-0 -top-[68px] overflow-hidden" aria-hidden>
      <motion.div style={{ y }} className="absolute inset-0 opacity-[0.85] will-change-transform">
        <img src={mountainsLight} alt="" className={`${img} dark:hidden`} draggable={false} />
        <img src={mountainsDark} alt="" className={`${img} hidden dark:block`} draggable={false} />
      </motion.div>
    </div>
  )
}
