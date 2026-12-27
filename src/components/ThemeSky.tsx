import { useLayoutEffect, useRef, type CSSProperties } from 'react'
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
 * Points on the arc between two angles, measured from where the sun and moon stand at the top of the sky (0 degrees) in
 * index.css. The left side is negative, and SET degrees is out of sight behind the ridge. Wide screens get a wide, low
 * arc. On upright ones that would be a narrow, tall ellipse, so there it is a true half circle that then drops straight
 * down.
 */
const arc = (from: number, to: number, upright: boolean) =>
  Array.from({ length: 22 }, (_, i) => {
    const angle = ((from + ((to - from) * i) / 21) * Math.PI) / 180
    if (!upright) return `translate(calc(min(35vw, 560px) * ${Math.sin(angle).toFixed(4)}), ${((1 - Math.cos(angle)) * 48).toFixed(3)}lvh)`
    const past = Math.max(0, Math.abs(angle) - Math.PI / 2)
    const x = past ? Math.sign(angle) : Math.sin(angle)
    const y = past ? 1 + past : 1 - Math.cos(angle)
    return `translate(${(x * 38).toFixed(3)}vw, ${(y * 38).toFixed(3)}vw)`
  })
const SET = { wide: 105, upright: 125 }

/**
 * The page's own stars and leaves: this copies the canvas of StarField or LeafField, which runs behind the sky.
 * Every star and leaf is in the same place as on the page, so they carry on as the page fades in. Once the page has
 * changed theme and dropped that canvas, the last picture stays.
 */
function PageBackdrop({ theme }: { theme: Theme }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    let raf = 0
    const copy = () => {
      raf = requestAnimationFrame(copy)
      const page = document.querySelector<HTMLCanvasElement>(`canvas[data-backdrop="${theme}"]`)
      if (!page?.width) return
      if (canvas.width !== page.width || canvas.height !== page.height) {
        canvas.width = page.width
        canvas.height = page.height
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(page, 0, 0)
    }
    copy()
    return () => cancelAnimationFrame(raf)
  }, [theme])
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />
}

function Sky({ theme }: { theme: Theme }) {
  return (
    <div className={`absolute inset-0 sky-${theme}`}>
      {theme === 'dark' && <PageBackdrop theme="dark" />}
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

/** The ridge's two hills, the far one first: outline (in a 1600 x 400 box) and colors. */
const HILLS = [
  { top: 'M0 190C130 170 210 90 330 84S520 176 650 172 850 60 980 54s200 116 330 122S1500 120 1600 104', light: '#DDE5F6', dark: '#1A2644' },
  { top: 'M0 268C190 210 330 226 520 262S850 232 1010 212s380 82 590 24', light: '#CBD7F0', dark: '#111A31' },
]

/** A hill as a mask, going down to `height` in the hill's own units. */
const mask = (top: string, height: number) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 ${height}" preserveAspectRatio="xMidYMax slice"><path d="${top}V${height}H0Z"/></svg>`)}")`

/**
 * Each hill is a single shape cut out of its two colors, and the colors blend inside it. Two hills in different colors
 * on top of each other would let the one behind show along the soft edge, as a thin outline.
 */
function Ridge({ from, to }: { from?: Theme; to: Theme }) {
  return HILLS.map((hill) => (
    <div key={hill.top} className="sky-hill" style={{ '--wide': mask(hill.top, 400), '--upright': mask(hill.top, 1600) } as CSSProperties}>
      {from && <div className="absolute inset-0" style={{ background: hill[from] }} />}
      <div data-part="hill-to" className="absolute inset-0" style={{ background: hill[to] }} />
    </div>
  ))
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

    const upright = window.matchMedia('(orientation: portrait)').matches
    const set = upright ? SET.upright : SET.wide

    const run = async () => {
      const scene = still
        ? []
        : [
            play(part('body-from'), { transform: arc(0, set, upright) }, { ...TRAVEL, easing: 'cubic-bezier(0.45, 0, 0.35, 1)' }),
            play(part('body-to'), { transform: arc(-set, 0, upright) }, { ...TRAVEL, easing: 'cubic-bezier(0.45, 0, 0.35, 1)' }),
            play(part('sky-to'), { opacity: [0, 1] }, SKY),
            play(part('dusk'), { opacity: [0, 1, 0] }, SKY),
            ...[...el.querySelectorAll('[data-part="hill-to"]')].map((hill) => play(hill, { opacity: [0, 1] }, SKY)),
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
      <Ridge from={still ? undefined : from} to={to} />
      {to === 'light' && <div data-part="leaves" className="absolute inset-0"><PageBackdrop theme="light" /></div>}
    </div>
  )
}

export default function ThemeSky() {
  const to = useThemeSwitch()
  return to && <Scene to={to} />
}
