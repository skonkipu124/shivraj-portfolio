import { useInView } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

/**
 * Dark-mode footer: one night sky behind everything, from the top edge of the footer down past the ridgeline, so the
 * text, the Capricorn and the lake all sit in the same picture. It deepens from the page's own background into the
 * blue of the lake. The stars fill its lower part, from beside the foot of the Capricorn (on phones, from the contact
 * buttons above it) down to the ridgeline, and the sky above them stays clear.
 *
 * The stars keep away from words: none sit behind or right beside anything marked `data-quiet`, and they come back
 * gradually around it. Around the Capricorn (`data-quiet="soft"`) only faint ones show, so it stays the brightest.
 *
 * It costs almost nothing while scrolling: the stars are painted once per layout on one still canvas, and the few that
 * twinkle are small elements whose opacity the browser animates without repainting. Those pause off screen, and hold
 * still with reduced motion.
 */

type Box = { x0: number; y0: number; x1: number; y1: number }
type Twinkle = { x: number; y: number; size: number; every: number; delay: number; spark: boolean }

/** square px of sky per star: raise it for fewer stars */
const ROOM = 3200
/** square px of sky per twinkling star */
const TWINKLE_ROOM = 42000
/** css px around words with no stars at all, and how much further it takes for the sky to fill up again */
const CLEAR = 9
const RETURN = 38
/** how far down the Capricorn's box the stars begin (0 is its top, 1 its bottom), and css px over which they come in */
const STARS_BEGIN = 0.79
const FADE = 45
const TINTS = ['220, 232, 255', '220, 232, 255', '240, 245, 255', '178, 208, 255', '255, 236, 214']

/** Deterministic pseudo-random (mulberry32), so the sky is the same on every visit. */
function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const away = (b: Box, x: number, y: number) => Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1))

export default function NightSky() {
  const ref = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const inView = useInView(ref)
  const [twinkles, setTwinkles] = useState<Twinkle[]>([])

  useEffect(() => {
    const el = ref.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    const host = el?.closest('[data-sky]')
    if (!el || !canvas || !ctx || !host) return
    let painted = ''

    const paint = () => {
      const o = el.getBoundingClientRect()
      const w = Math.round(o.width)
      const h = Math.round(o.height)
      if (!w || !h) return
      const place = (r: DOMRect): Box => ({ x0: r.left - o.left, y0: r.top - o.top, x1: r.right - o.left, y1: r.bottom - o.top })

      // the words, line by line, and whatever else asks for calm
      const quiet: Box[] = []
      const soft: Box[] = []
      for (const q of host.querySelectorAll<HTMLElement>('[data-quiet]')) {
        if (q.dataset.quiet === 'soft') soft.push(place(q.getBoundingClientRect()))
        else if (q.dataset.quiet === 'box') quiet.push(...Array.from(q.children, (c) => place(c.getBoundingClientRect())))
        else {
          const range = document.createRange()
          range.selectNodeContents(q)
          quiet.push(...Array.from(range.getClientRects(), place))
        }
      }
      // beside the text the stars begin part way down the Capricorn; on phones, where the Capricorn sits below the
      // text, they begin at the contact buttons
      const sign = soft[0]
      const links = host.querySelector('[data-quiet="box"]')?.firstElementChild
      const from = links ? place(links.getBoundingClientRect()) : undefined
      const stacked = sign && from && sign.y0 >= from.y1
      const top = stacked ? from.y0 : sign ? sign.y0 + (sign.y1 - sign.y0) * STARS_BEGIN : h * 0.36
      const fade = stacked ? FADE / 3 : FADE
      const land = host.querySelector('[data-land]')
      const scene = land ? place(land.getBoundingClientRect()) : { x0: 0, y0: h * 0.6, x1: w, y1: h }
      const low = scene.y0 + (scene.y1 - scene.y0) * 0.62 // about the shoreline

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const key = [w, h, dpr, ...[...quiet, ...soft].flatMap((b) => [b.x0, b.y0, b.x1, b.y1].map((v) => Math.round(v / 4)))].join()
      if (key === painted) return
      painted = key

      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      /** How much of a star may show here, from 0 (behind words, or above where the stars begin) to 1 (open sky). */
      const open = (x: number, y: number) => {
        let v = smooth(top, top + fade, y) * (1 - 0.8 * smooth(scene.y0 + (low - scene.y0) * 0.2, low, y))
        for (const b of quiet) {
          const d = away(b, x, y)
          if (d < CLEAR) return 0
          v = Math.min(v, 0.25 + 0.75 * smooth(CLEAR, CLEAR + RETURN, d))
        }
        return v
      }
      // stacked, the Capricorn's box spans the screen but the drawing only its middle, so the sides get full stars
      const side = stacked ? (sign.x1 - sign.x0) * 0.2 : 0
      const calm = (x: number, y: number) => soft.some((b) => away({ ...b, x0: b.x0 + side, x1: b.x1 - side }, x, y) === 0)

      const r = rng(73)
      // one star somewhere in each square of a loose grid, so a few stars still cover the whole sky without clumps
      const cols = Math.max(1, Math.round(w / Math.sqrt(ROOM)))
      const rows = Math.max(1, Math.round((low - top) / Math.sqrt(ROOM)))
      for (let i = 0; i < cols * rows; i++) {
        const x = (((i % cols) + r()) * w) / cols
        const y = top + ((Math.floor(i / cols) + r()) * (low - top)) / rows
        const big = Math.pow(r(), 7) // mostly tiny, a few bright
        const tint = TINTS[Math.floor(r() * TINTS.length)]
        const glow = 0.32 + r() * 0.45
        const v = open(x, y)
        if (v < 0.04) continue
        const bright = big * v * (calm(x, y) ? 0.2 : 1)
        const size = 0.45 + r() * 0.3 + bright * 0.75
        const alpha = Math.min(1, glow * v + bright * 0.4)
        if (bright > 0.35) {
          const halo = ctx.createRadialGradient(x, y, 0, x, y, size * 5)
          halo.addColorStop(0, `rgba(${tint}, ${0.28 * alpha})`)
          halo.addColorStop(1, `rgba(${tint}, 0)`)
          ctx.fillStyle = halo
          ctx.fillRect(x - size * 5, y - size * 5, size * 10, size * 10)
        }
        ctx.fillStyle = `rgba(${tint}, ${alpha})`
        ctx.beginPath()
        ctx.arc(x, y, size, 0, Math.PI * 2)
        ctx.fill()
      }

      const next: Twinkle[] = []
      const q = rng(19)
      for (let i = Math.round((w * (low - top)) / TWINKLE_ROOM); i > 0; i--) {
        const x = q() * w
        const y = top + q() * (low - top)
        const spark = q() < 0.3
        const size = spark ? 9 + q() * 5 : 5 + q() * 3
        const every = 3.5 + q() * 5
        const delay = -q() * every
        if (open(x, y) > 0.7 && !calm(x, y)) next.push({ x, y, size, every, delay, spark })
      }
      setTwinkles(next)
    }

    // once per frame at most, however many things change at once
    let raf = 0
    const later = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(paint)
    }
    later()
    const ro = new ResizeObserver(later)
    ro.observe(el)
    // the Capricorn's caption arrives with its own code, after this
    const mo = new MutationObserver(later)
    mo.observe(host, { childList: true, subtree: true })
    document.fonts?.ready.then(later)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      mo.disconnect()
    }
  }, [])

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      {twinkles.map((s, i) => (
        <span
          key={i}
          className={s.spark ? 'sky-twinkle sky-spark' : 'sky-twinkle'}
          style={{
            left: s.x - s.size / 2,
            top: s.y - s.size / 2,
            width: s.size,
            height: s.size,
            animationDuration: `${s.every}s`,
            animationDelay: `${s.delay}s`,
            animationPlayState: inView ? 'running' : 'paused',
          }}
        />
      ))}
    </div>
  )
}
