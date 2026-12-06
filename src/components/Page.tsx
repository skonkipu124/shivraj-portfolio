import { motion } from 'framer-motion'
import { useLayoutEffect, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { EASE } from '../lib/motion'

/** Route wrapper: instant scroll-to-top (or to a requested anchor) + calm cross-fade. */
export default function Page({ children }: { children: ReactNode }) {
  const location = useLocation()
  const target = (location.state as { scrollTo?: string } | null)?.scrollTo ?? location.hash.replace('#', '')

  useLayoutEffect(() => {
    if (target) {
      const el = document.getElementById(target)
      if (el) {
        // let layout settle, then glide to the anchor
        requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }))
        return
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
  }, [location.key, target])

  return (
    <motion.main
      id="main"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.35, ease: EASE }}
    >
      {children}
    </motion.main>
  )
}
