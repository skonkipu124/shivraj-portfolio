import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'

/**
 * Muted looping video that starts from the beginning the first time it is half on screen,
 * pauses while scrolled away, and resumes when it comes back. The file only starts downloading
 * once the video is close to the screen, so it does not slow down the first page load.
 */
export default function InViewVideo({ src, poster, label, className = '' }: { src: string; poster?: string; label: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const v = ref.current
    if (!v) return
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        v.preload = 'auto'
        near.disconnect()
      },
      { rootMargin: '600px 0px' },
    )
    near.observe(v)
    if (reduce) return () => near.disconnect()
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {})
        else v.pause()
      },
      { threshold: 0.5 },
    )
    io.observe(v)
    return () => {
      near.disconnect()
      io.disconnect()
    }
  }, [reduce])

  return <video ref={ref} src={src} poster={poster} className={className} muted loop playsInline preload="none" aria-label={label} />
}
