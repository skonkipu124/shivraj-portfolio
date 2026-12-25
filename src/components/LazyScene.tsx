import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Holds a drawing's space on the page, then loads its code when the reader is about two screens away.
 * `className` must carry the drawing's size, so nothing moves when it arrives.
 */
export default function LazyScene({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        setNear(true)
        io.disconnect()
      },
      { rootMargin: '1600px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={className} aria-hidden>
      {near && <Suspense fallback={null}>{children}</Suspense>}
    </div>
  )
}
