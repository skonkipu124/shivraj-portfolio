import { useLayoutEffect, useRef } from 'react'
import { nextFrame, scenesReady } from '../lib/scenes'
import { endSwitch, swapTheme, useThemeSwitch, type Theme, type ThemeSwitch } from '../lib/theme'

/**
 * The light/dark switch: a sky opens out of the button and covers the page, the sun sets and the moon rises (or the
 * other way round), and the page opens out of whichever is up. About 1.5 seconds in all.
 *
 * The page changes theme while it is covered, and the sky waits for the footer's drawings if they are near the screen,
 * so nothing is seen loading. Everything that moves during that change is a transform or an opacity, which keeps
 * running smoothly while the browser is busy with the page. With reduced motion a still sky fades in and out.
 */
const COVER = 420
const TURN_DELAY = 180
const TURN = 820
const OPEN = 520
const FADE = 200
/** Longest the sky stays up for drawings that are slow to arrive (ms). */
const WAIT = 2500

const IN_OUT = 'cubic-bezier(0.6, 0, 0.3, 1)'

/** The whole screen with a round hole in it. Both ends of the animation have the same shape, so browsers can blend them. */
const hole = (x: number, y: number, r: number) =>
  `path(evenodd, "M -4000 -4000 H 12000 V 12000 H -4000 Z M ${x - r} ${y} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z")`

/** Distance from a point to the farthest corner of the sky. */
const reach = (x: number, y: number, { clientWidth: w, clientHeight: h }: HTMLElement) =>
  Math.ceil(Math.hypot(Math.max(x, w - x), Math.max(y, h - y)))

/** Fixed scatter, in percent of the sky: x, y, size in px. */
const STARS = Array.from({ length: 70 }, (_, i) => {
  const at = (n: number) => (Math.sin((i + 1) * n) * 43758.5453) % 1
  return { x: Math.abs(at(12.9898)) * 100, y: Math.abs(at(78.233)) * 72, r: i % 9 === 0 ? 1.9 : 0.7 + Math.abs(at(37.719)) * 0.6 }
})

function Sky({ theme }: { theme: Theme }) {
  if (theme === 'light')
    return (
      <div className="sky-day absolute inset-0">
        <svg className="sky-cloud left-[8%] top-[20%] w-[clamp(130px,17vw,270px)]" viewBox="0 0 200 70"><path d={CLOUD} /></svg>
        <svg className="sky-cloud right-[7%] top-[36%] w-[clamp(110px,14vw,220px)]" viewBox="0 0 200 70"><path d={CLOUD} /></svg>
      </div>
    )
  return (
    <div className="sky-night absolute inset-0">
      <svg className="absolute inset-0 h-full w-full" fill="#E2E8FF">
        {STARS.map((s, i) => (
          <circle key={i} cx={`${s.x}%`} cy={`${s.y}%`} r={s.r} opacity={s.r > 1.5 ? 0.95 : 0.6} />
        ))}
      </svg>
    </div>
  )
}
const CLOUD = 'M22 70a22 22 0 0 1 2-44 34 34 0 0 1 62-10 27 27 0 0 1 46 12 21 21 0 0 1 40 6 18 18 0 0 1 6 36Z'

/** The meadow by day and the mountains by night, in the colors of the footer's drawings. */
function Land({ theme }: { theme: Theme }) {
  return (
    <svg className="sky-land" viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice">
      {theme === 'light' ? (
        <>
          <path fill="#DDEFBE" d="M0 190C260 90 470 100 720 170S1260 210 1600 90V400H0Z" />
          <path fill="#C3E290" d="M0 250C300 300 560 170 860 210S1340 290 1600 200V400H0Z" />
          <path fill="#A2D267" d="M0 330C340 250 640 330 900 310S1380 270 1600 320V400H0Z" />
        </>
      ) : (
        <>
          <path fill="#2A5674" d="M0 230 130 150 260 235 430 70 560 190 660 130 800 240 900 160 990 215 1150 50 1310 210 1420 130 1600 250V400H0Z" />
          <path fill="#CFE6F7" d="M430 70 372 126 402 118 424 142 446 116 484 120ZM1150 50 1092 110 1122 102 1146 130 1172 100 1204 104Z" />
          <path fill="#1B3F5A" d="M0 290 180 220 340 290 520 210 720 300 880 235 1060 295 1260 215 1440 290 1600 240V400H0Z" />
          <path fill="#0C1D30" d="M0 330C300 290 520 350 800 325S1340 290 1600 345V400H0Z" />
        </>
      )}
    </svg>
  )
}

function Scene({ to, x, y }: ThemeSwitch) {
  const from: Theme = to === 'dark' ? 'light' : 'dark'
  const ref = useRef<HTMLDivElement>(null)
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    let live = true
    const running: Animation[] = []
    const play = (target: Element, frames: Keyframe[], duration: number, easing = 'linear', delay = 0) => {
      const a = target.animate(frames, { duration, easing, delay, fill: 'both' })
      running.push(a)
      return a.finished
    }
    const part = (name: string) => el.querySelector(`[data-part="${name}"]`)!

    const run = async () => {
      if (still) {
        await play(el, [{ opacity: 0 }, { opacity: 1 }], FADE)
        swapTheme(to)
        await scenesReady(WAIT)
        await play(el, [{ opacity: 1 }, { opacity: 0 }], FADE)
        return
      }
      const turn = Promise.all([
        play(part('wheel'), [{ transform: 'rotate(0deg)' }, { transform: 'rotate(180deg)' }], TURN, IN_OUT, TURN_DELAY),
        play(part('sky-to'), [{ opacity: 0 }, { opacity: 1 }], TURN * 0.7, 'ease-in-out', TURN_DELAY + TURN * 0.2),
        play(part('dusk'), [{ opacity: 0 }, { opacity: 1, offset: 0.45 }, { opacity: 0 }], TURN, 'ease-in-out', TURN_DELAY),
        play(part('land-from'), [{ transform: 'none' }, { transform: 'translateY(101%)' }], TURN * 0.6, 'ease-in', TURN_DELAY + TURN * 0.25),
        play(part('land-to'), [{ transform: 'translateY(101%)' }, { transform: 'none' }], TURN * 0.7, 'cubic-bezier(0.22, 1, 0.36, 1)', TURN_DELAY + TURN * 0.3),
      ])
      await play(
        el,
        [{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${reach(x, y, el)}px at ${x}px ${y}px)` }],
        COVER,
        'cubic-bezier(0.5, 0, 0.4, 1)',
      )
      if (!live) return
      await nextFrame()
      swapTheme(to)
      await Promise.all([turn, scenesReady(WAIT)])
      if (!live) return
      const body = part('body-to').getBoundingClientRect()
      const cx = Math.round(body.left + body.width / 2)
      const cy = Math.round(body.top + body.height / 2)
      await play(el, [{ clipPath: hole(cx, cy, 0) }, { clipPath: hole(cx, cy, reach(cx, cy, el)) }], OPEN, 'cubic-bezier(0.6, 0, 0.5, 1)')
    }
    run()
      .catch(() => live && swapTheme(to)) // an animation was cut short: still end up in the theme that was asked for
      .finally(() => live && endSwitch())
    return () => {
      live = false
      running.forEach((a) => a.cancel())
    }
  }, [to, x, y, still])

  return (
    <div ref={ref} className="theme-sky no-print" aria-hidden>
      {!still && <Sky theme={from} />}
      <div data-part="sky-to" className="absolute inset-0"><Sky theme={to} /></div>
      <div data-part="dusk" className="sky-dusk absolute inset-0 opacity-0" />
      <div data-part="wheel" className="sky-wheel" style={still ? { transform: 'rotate(180deg)' } : undefined}>
        {!still && <span className={`sky-body sky-body-${from}`} />}
        <span data-part="body-to" className={`sky-body sky-body-${to} sky-body-next`} />
      </div>
      {!still && <div data-part="land-from" className="absolute inset-0"><Land theme={from} /></div>}
      <div data-part="land-to" className="absolute inset-0"><Land theme={to} /></div>
    </div>
  )
}

export default function ThemeSky() {
  const change = useThemeSwitch()
  return change && <Scene {...change} />
}
