import { useEffect, useRef } from 'react'

/**
 * Dark-edition light source: a soft navy glow that trails the pointer with an eased lag.
 * Moves via transform only (GPU-composited). Static when the user prefers reduced motion
 * or has no hover-capable pointer.
 */
export default function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const W = 1300
    const H = 900
    const pos = { x: window.innerWidth / 2, y: 380 }
    const target = { ...pos }
    const grid = gridRef.current
    // The footer hides the grid, so it isn't repainted while the pointer is down there.
    let covered = false
    const apply = () => {
      el.style.transform = `translate3d(${pos.x - W / 2}px, ${pos.y - H / 2}px, 0)`
      if (grid && !covered) {
        // spotlight mask follows the glow; grid offset tracks scroll so lines align with the page grid
        grid.style.setProperty('--mx', `${pos.x}px`)
        grid.style.setProperty('--my', `${pos.y}px`)
        grid.style.backgroundPosition = `0px ${-(window.scrollY % 56)}px`
      }
    }
    apply()

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (reduce || !fine) {
      const onResize = () => {
        pos.x = window.innerWidth / 2
        apply()
      }
      window.addEventListener('resize', onResize)
      return () => window.removeEventListener('resize', onResize)
    }

    let raf = 0
    const tick = () => {
      // ease toward the pointer: calm, slightly delayed follow
      pos.x += (target.x - pos.x) * 0.08
      pos.y += (target.y - pos.y) * 0.08
      apply()
      raf = Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.5 ? requestAnimationFrame(tick) : 0
    }
    const onMove = (e: PointerEvent) => {
      const over = e.target instanceof Element && e.target.closest('footer') !== null
      if (over !== covered) {
        covered = over
        if (grid) grid.style.visibility = over ? 'hidden' : ''
      }
      target.x = e.clientX
      target.y = e.clientY
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const onScroll = () => apply()
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      <div
        ref={ref}
        className="absolute left-0 top-0 hidden h-[900px] w-[1300px] will-change-transform dark:block"
        style={{
          background:
            'radial-gradient(closest-side, var(--glow-a, rgba(30, 56, 160, 0.55)), var(--glow-b, rgba(20, 34, 100, 0.28)) 50%, transparent 100%)',
        }}
      />
      <div ref={gridRef} className="grid-reveal absolute inset-0" />
    </div>
  )
}
