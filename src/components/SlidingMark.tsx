import { useLayoutEffect, useRef } from 'react'

/** Where each mark was when it was last taken off the page. */
const lastSeen = new Map<string, { x: number; w: number; at: number }>()

/**
 * The bar or pill behind the active tab. Render it inside the active tab only: when another tab takes over, it
 * slides across from the old one. `id` names the row of tabs.
 */
export default function SlidingMark({ id, className }: { id: string; className: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    const tab = el?.parentElement
    if (!el || !tab) return
    // measured along the row, so sideways scrolling makes no difference
    const x = tab.offsetLeft + el.offsetLeft
    const w = el.offsetWidth
    const from = lastSeen.get(id)
    // only when it has just left another tab, not when it comes back on a new page
    if (from && w && performance.now() - from.at < 50 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.animate([{ transform: `translateX(${from.x - x}px) scaleX(${from.w / w})` }, { transform: 'none' }], {
        duration: 350,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      })
    }
    return () => {
      lastSeen.set(id, { x, w, at: performance.now() })
    }
  }, [id])
  return <span ref={ref} className={`origin-left ${className}`} />
}
