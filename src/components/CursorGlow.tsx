import { useEffect, useRef } from 'react'

/**
 * Soft light that trails the pointer with an eased lag: deep navy in dark, a pale accent tint in light.
 * Colors come from --glow-a and --glow-b in index.css, so each case study theme tints its own.
 * Moves via transform only (GPU-composited). Static when the user prefers reduced motion
 * or has no hover-capable pointer.
 */
export default function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const W = 1300
    const H = 900
    const pos = { x: window.innerWidth / 2, y: 380 }
    const target = { ...pos }
    const apply = () => {
      el.style.transform = `translate3d(${pos.x - W / 2}px, ${pos.y - H / 2}px, 0)`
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
      target.x = e.clientX
      target.y = e.clientY
      if (!raf) raf = requestAnimationFrame(tick)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      <div
        ref={ref}
        className="absolute left-0 top-0 h-[900px] w-[1300px] will-change-transform"
        style={{ background: 'radial-gradient(closest-side, var(--glow-a), var(--glow-b) 50%, transparent 100%)' }}
      />
    </div>
  )
}
