import { m } from 'framer-motion'
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { glide } from '../lib/jump'
import { EASE } from '../lib/motion'

/** Route wrapper: instant scroll-to-top (or to a requested anchor) + calm fade-in. */
export default function Page({ children }: { children: ReactNode }) {
  const location = useLocation()
  const panel = (location.state as { panel?: boolean } | null)?.panel === true
  const target = (location.state as { scrollTo?: string } | null)?.scrollTo ?? location.hash.replace('#', '')

  const arrived = useRef(false)

  useLayoutEffect(() => {
    if (target) {
      const el = document.getElementById(target)
      if (el) {
        // let layout settle; a new page starts at the anchor, and one that is already open glides to it,
        // unless a panel hides the page
        const behavior = arrived.current && !panel ? glide() : ('instant' as ScrollBehavior)
        requestAnimationFrame(() => el.scrollIntoView({ behavior, block: 'start' }))
        return
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
  }, [location.key, target, panel])

  useEffect(() => {
    arrived.current = true
  }, [])

  return (
    <m.main
      id="main"
      tabIndex={-1} // so focus can be put here (PageAnnouncer)
      className="outline-none"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EASE }}
    >
      {children}
    </m.main>
  )
}
