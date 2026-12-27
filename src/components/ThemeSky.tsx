import { useEffect, useLayoutEffect, useRef } from 'react'
import { scenesReady } from '../lib/scenes'
import { endSwitch, swapTheme, useThemeSwitch, type Theme } from '../lib/theme'

/**
 * The light/dark switch. The page fades out to a pale sky over a quiet ridge. The sun and the moon travel one arc: as
 * the sun goes down on the right, the moon comes up on the left and the sky darkens (or the other way round). Then the
 * page fades back in. About 1.7 seconds in all.
 *
 * The page changes theme while it is out of sight, and stays there until the footer's drawings have arrived if they
 * are near the screen, so nothing is seen loading. Only opacity and transform move, which keeps running smoothly while
 * the browser is busy with the page. With reduced motion nothing moves: it only fades.
 */
const FADE_OUT = 320
const TRAVEL = { delay: 140, duration: 1040 }
const SKY = { delay: 260, duration: 640 }
/** The leaves show up once the morning is mostly here. */
const LEAVES = { delay: 620, duration: 480 }
const FADE_IN = 420
/** With reduced motion: each of the two fades. */
const FADE_STILL = 200
/** Longest the page stays hidden for drawings that are slow to arrive (ms). */
const WAIT = 2500

/**
 * Points on the arc, from the top of the sky (0 degrees) to out of sight behind the ridge (105), measured from where
 * the sun and moon stand in index.css. `from` and `to` are degrees; the left side is negative.
 */
const arc = (from: number, to: number) =>
  Array.from({ length: 22 }, (_, i) => {
    const angle = ((from + ((to - from) * i) / 21) * Math.PI) / 180
    return `translate(calc(min(35vw, 560px) * ${Math.sin(angle).toFixed(4)}), ${((1 - Math.cos(angle)) * 48).toFixed(3)}lvh)`
  })

/** x and y in percent of the sky, radius in px. */
const STARS = [
  [8, 22, 1], [15, 47, 0.8], [22, 12, 1.4], [29, 34, 0.8], [36, 20, 1], [43, 9, 0.8], [58, 15, 1.1], [64, 38, 0.8],
  [71, 24, 1.5], [78, 10, 0.8], [84, 42, 1], [91, 19, 1.1], [95, 50, 0.8], [5, 58, 0.8],
]

function Sky({ theme }: { theme: Theme }) {
  return (
    <div className={`absolute inset-0 sky-${theme}`}>
      {theme === 'dark' && (
        <svg className="absolute inset-0 h-full w-full" fill="#DCE5F7">
          {STARS.map(([x, y, r]) => (
            <circle key={x} cx={`${x}%`} cy={`${y}%`} r={r} opacity="0.6" />
          ))}
        </svg>
      )}
    </div>
  )
}

function Body({ theme }: { theme: Theme }) {
  return (
    <svg className={`sky-body sky-body-${theme}`} viewBox="0 0 48 48">
      {theme === 'light' ? (
        <circle cx="24" cy="24" r="17" fill="#F3C078" />
      ) : (
        <path d="M27 6a18 18 0 1 0 15 27A15 15 0 0 1 27 6Z" fill="#DCE5F7" />
      )}
    </svg>
  )
}

/** The same ridge day and night, only its colors differ. */
function Ridge({ theme }: { theme: Theme }) {
  const [far, near] = theme === 'light' ? ['#DDE5F6', '#CBD7F0'] : ['#1A2644', '#111A31']
  return (
    <svg className="sky-ridge" viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice">
      <path fill={far} d="M0 190C130 170 210 90 330 84S520 176 650 172 850 60 980 54s200 116 330 122S1500 120 1600 104V400H0Z" />
      <path fill={near} d="M0 268C190 210 330 226 520 262S850 232 1010 212s380 82 590 24V400H0Z" />
    </svg>
  )
}

/**
 * The leaves in the morning sky are the page's own: this copies LeafField's canvas, which is already running behind the
 * sky, so every leaf is in the same place when the page fades in and simply keeps falling.
 */
function Leaves() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    let raf = 0
    const copy = () => {
      raf = requestAnimationFrame(copy)
      const page = document.querySelector<HTMLCanvasElement>('canvas[data-leaves]')
      if (!page?.width) return // the page hasn't changed to light yet
      if (canvas.width !== page.width || canvas.height !== page.height) {
        canvas.width = page.width
        canvas.height = page.height
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(page, 0, 0)
    }
    copy()
    return () => cancelAnimationFrame(raf)
  }, [])
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />
}

function Scene({ to }: { to: Theme }) {
  const from: Theme = to === 'dark' ? 'light' : 'dark'
  const ref = useRef<HTMLDivElement>(null)
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    let live = true
    const running: Animation[] = []
    const play = (target: Element, frames: PropertyIndexedKeyframes, options: KeyframeAnimationOptions) => {
      const a = target.animate(frames, { easing: 'ease-in-out', fill: 'both', ...options })
      running.push(a)
      return a.finished
    }
    const part = (name: string) => el.querySelector(`[data-part="${name}"]`)!

    const run = async () => {
      const scene = still
        ? []
        : [
            play(part('body-from'), { transform: arc(0, 105) }, { ...TRAVEL, easing: 'cubic-bezier(0.45, 0, 0.35, 1)' }),
            play(part('body-to'), { transform: arc(-105, 0) }, { ...TRAVEL, easing: 'cubic-bezier(0.45, 0, 0.35, 1)' }),
            play(part('sky-to'), { opacity: [0, 1] }, SKY),
            play(part('dusk'), { opacity: [0, 1, 0] }, SKY),
            play(part('ridge-to'), { opacity: [0, 1] }, SKY),
            // once it is covered, so its edge doesn't show through as a thin line
            play(part('ridge-from'), { opacity: [1, 0] }, { delay: SKY.delay + SKY.duration, duration: 120 }),
            ...(to === 'light' ? [play(part('leaves'), { opacity: [0, 1] }, LEAVES)] : []),
          ]
      await play(el, { opacity: [0, 1] }, { duration: still ? FADE_STILL : FADE_OUT })
      if (!live) return
      swapTheme(to)
      await Promise.all([...scene, scenesReady(WAIT)])
      if (live) await play(el, { opacity: [1, 0] }, { duration: still ? FADE_STILL : FADE_IN })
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
      {!still && <Sky theme={from} />}
      <div data-part="sky-to" className="absolute inset-0"><Sky theme={to} /></div>
      <div data-part="dusk" className="sky-dusk absolute inset-0 opacity-0" />
      {!still && <div data-part="body-from" className="absolute inset-0"><Body theme={from} /></div>}
      <div data-part="body-to" className="absolute inset-0"><Body theme={to} /></div>
      {!still && <div data-part="ridge-from" className="absolute inset-0"><Ridge theme={from} /></div>}
      <div data-part="ridge-to" className="absolute inset-0"><Ridge theme={to} /></div>
      {to === 'light' && <div data-part="leaves" className="absolute inset-0"><Leaves /></div>}
    </div>
  )
}

export default function ThemeSky() {
  const to = useThemeSwitch()
  return to && <Scene to={to} />
}
