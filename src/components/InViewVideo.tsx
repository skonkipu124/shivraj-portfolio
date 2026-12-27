import { useReducedMotion } from 'framer-motion'
import { Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { afterOpening } from '../lib/opening'
import { isPaused, onPauseChange } from '../lib/pause'

/**
 * Muted looping video that starts from the beginning the first time it is half on screen,
 * pauses while scrolled away or with the header's pause button, and resumes when it comes back. The video and its poster only start
 * downloading once it is close to the screen and the opening screen has gone, so it does not slow down the first page load.
 *
 * With reduced motion it never plays by itself and shows `still` if there is one, otherwise the poster.
 *
 * iPhone Safari notes:
 * - Autoplay is only allowed when the element is muted, so `muted` is set on the element itself
 *   (React only sets the property, not the attribute Safari checks before the first play).
 * - Changing `preload` after mount does not start a download on iOS, so `load()` is called.
 * - In Low Power Mode iOS refuses every autoplay. Then the next tap anywhere starts it, and a
 *   play button over the poster shows the video can be played.
 */
export default function InViewVideo({ src, poster, still, label, className = '' }: { src: string; poster?: string; still?: string; label: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const reduce = useReducedMotion()
  const [blocked, setBlocked] = useState(false)
  const [near, setNear] = useState(false)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    v.muted = true
    v.defaultMuted = true
    v.setAttribute('muted', '')
    v.setAttribute('playsinline', '')
    v.setAttribute('webkit-playsinline', '')

    let loaded = false
    const ensureLoaded = () => {
      if (loaded) return
      loaded = true
      v.preload = 'auto'
      v.load()
    }

    let visible = false
    const onGesture = () => {
      if (visible && !isPaused()) tryPlay()
    }
    const removeGesture = () => {
      document.removeEventListener('touchend', onGesture)
      document.removeEventListener('click', onGesture)
    }
    const tryPlay = () => {
      ensureLoaded()
      const p = v.play()
      if (!p) return
      p.then(
        () => {
          setBlocked(false)
          removeGesture()
        },
        (err: DOMException) => {
          // NotAllowedError: autoplay refused (e.g. Low Power Mode). Wait for a tap.
          if (err?.name !== 'NotAllowedError') return
          setBlocked(true)
          document.addEventListener('touchend', onGesture, { passive: true })
          document.addEventListener('click', onGesture)
        },
      )
    }

    const nearby = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        setNear(true)
        ensureLoaded()
        nearby.disconnect()
      },
      { rootMargin: '600px 0px' },
    )
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting
        update()
      },
      { threshold: 0.5 },
    )
    const update = () => {
      if (visible && !isPaused()) tryPlay()
      else v.pause()
    }
    const offPause = reduce ? () => {} : onPauseChange(update)
    const cancel = afterOpening(() => {
      nearby.observe(v)
      if (!reduce) io.observe(v)
    })
    return () => {
      cancel()
      nearby.disconnect()
      io.disconnect()
      offPause()
      removeGesture()
    }
  }, [reduce])

  return (
    <>
      <video ref={ref} src={src} poster={near ? (reduce && still) || poster : undefined} className={className} muted loop playsInline preload="none" aria-label={label} />
      {blocked && (
        <button
          type="button"
          onClick={() => ref.current?.play().then(() => setBlocked(false), () => {})}
          className="absolute inset-0 flex items-center justify-center"
          aria-label={`Play ${label}`}
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm">
            <Play className="h-5 w-5 translate-x-[1px]" fill="currentColor" />
          </span>
        </button>
      )}
    </>
  )
}
