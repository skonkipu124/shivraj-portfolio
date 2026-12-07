import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'

/**
 * Muted looping video that starts from the beginning the first time it is half on screen,
 * pauses while scrolled away, and resumes when it comes back.
 */
export default function InViewVideo({ src, poster, label, className = '' }: { src: string; poster?: string; label: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const v = ref.current
    if (!v || reduce) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {})
        else v.pause()
      },
      { threshold: 0.5 },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [reduce])

  return <video ref={ref} src={src} poster={poster} className={className} muted loop playsInline preload="auto" aria-label={label} />
}
