import { useLayoutEffect, useRef } from 'react'
import { scenesReady } from '../lib/scenes'
import { endSwitch, swapTheme, useThemeSwitch, type Theme } from '../lib/theme'

/**
 * The light/dark switch. The page fades out to its own plain background, a small sun sets behind a thin line and a
 * moon rises in its place (or the other way round) as the background changes, and the page fades back in. About 1.6
 * seconds in all.
 *
 * The page changes theme while it is out of sight, and stays there until the footer's drawings have arrived if they
 * are near the screen, so nothing is seen loading. Only opacity and transform move, which keeps running smoothly while
 * the browser is busy with the page. With reduced motion nothing moves: it only fades.
 */
const FADE_OUT = 320
const SET = 460
const SET_DELAY = 120
const TINT = 460
const RISE = 500
const FADE_IN = 420
/** With reduced motion: each of the two fades. */
const FADE_STILL = 200
/** Longest the page stays hidden for drawings that are slow to arrive (ms). */
const WAIT = 2500

function Body({ theme, part }: { theme: Theme; part: string }) {
  return (
    <svg data-part={part} className="sky-body" viewBox="0 0 48 48">
      {theme === 'light' ? (
        <circle cx="24" cy="24" r="17" fill="#EDB458" />
      ) : (
        <path d="M27 6a18 18 0 1 0 15 27A15 15 0 0 1 27 6Z" fill="#C9D4EA" />
      )}
    </svg>
  )
}

function Scene({ to }: { to: Theme }) {
  const ref = useRef<HTMLDivElement>(null)
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    let live = true
    const running: Animation[] = []
    const play = (target: Element, frames: PropertyIndexedKeyframes, duration: number, easing = 'ease-in-out', delay = 0) => {
      const a = target.animate(frames, { duration, easing, delay, fill: 'both' })
      running.push(a)
      return a.finished
    }
    const part = (name: string) => el.querySelector(`[data-part="${name}"]`)!
    const below = 'translateY(105%)'

    // hold the background the page has now; the layer over it follows the new theme once it is in
    el.style.backgroundColor = getComputedStyle(document.body).backgroundColor

    const run = async () => {
      play(part('tint'), { opacity: [0, 0] }, 0)
      if (still) {
        await play(el, { opacity: [0, 1] }, FADE_STILL)
      } else {
        play(part('next'), { transform: [below, below] }, 0)
        const set = play(part('now'), { transform: ['none', below] }, SET, 'cubic-bezier(0.5, 0, 0.75, 0.6)', SET_DELAY)
        await play(el, { opacity: [0, 1] }, FADE_OUT)
        if (!live) return
        swapTheme(to)
        await set
      }
      if (!live) return
      if (still) swapTheme(to)
      const ready = scenesReady(WAIT)
      const tint = play(part('tint'), { opacity: [0, 1] }, still ? 0 : TINT)
      if (!still) await play(part('next'), { transform: [below, 'none'] }, RISE, 'cubic-bezier(0.22, 1, 0.36, 1)')
      await Promise.all([tint, ready])
      if (live) await play(el, { opacity: [1, 0] }, still ? FADE_STILL : FADE_IN)
    }
    run()
      .catch(() => live && swapTheme(to)) // an animation was cut short: still end up in the theme that was asked for
      .finally(() => live && endSwitch())
    return () => {
      live = false
      running.forEach((a) => a.cancel())
    }
  }, [to, still])

  return (
    <div ref={ref} className="theme-sky no-print" aria-hidden>
      <div data-part="tint" className="absolute inset-0 bg-canvas" />
      <div className="sky-window">
        {!still && <Body theme={to === 'dark' ? 'light' : 'dark'} part="now" />}
        <Body theme={to} part="next" />
      </div>
    </div>
  )
}

export default function ThemeSky() {
  const to = useThemeSwitch()
  return to && <Scene to={to} />
}
