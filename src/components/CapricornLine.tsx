import { useEffect, useRef } from 'react'
import { CAP_H, CAP_LINES, CAP_STARS, CAP_STROKES, CAP_W } from '../data/capricorn'

/**
 * Capricorn, the sea-goat, drawn in starlight for the dark-mode footer. The line work is traced from the reference
 * artwork (data/capricorn.ts): curling horns, a mane of curls, the fan fin, the coiled fish tail, the hooves.
 *
 * Lines are fine and taper to a point wherever they end freely (curl tips, fin spikes, strands of fur), and stay
 * full where they join another line. Tiny stars sit along the lines and twinkle, now and then one of them flares,
 * and faint stardust hangs around the figure, so the whole thing reads as a star system rather than a drawing.
 *
 * When it scrolls into view the lines draw themselves in, outward from the head, then the constellation's stars
 * appear and link up. Three canvases: the lines (static once drawn, with a CSS glow), and the twinkles on top,
 * which animate only while the footer is on screen. With reduced motion everything is drawn once, still.
 */

type Stroke = {
  x: Float32Array
  y: Float32Array
  nx: Float32Array
  ny: Float32Array
  s: Float32Array
  /** width factor along the stroke: tapers toward free ends */
  f: Float32Array
  len: number
  closed: boolean
  taper0: boolean
  taper1: boolean
  delay: number
  dur: number
}
type Glint = { x: number; y: number; stroke: number; at: number; r: number; a: number; fq: number; ph: number }
type Dust = { x: number; y: number; r: number; a: number; fq: number; ph: number }

const STEP = 1.5 // sample spacing along a stroke, drawing units
const TAPER = 40 // how far a free end runs before the line reaches full width, drawing units
const DRAW_SPREAD = 1.8 // seconds over which the strokes start drawing, head first
const STARS_AT = 2.4 // seconds: constellation stars start to appear
const LINES_AT = 2.7 // seconds: constellation lines start to link up
const INTRO_END = 4.8

const LINE = '#E2F4FF'
const GLOW = 'drop-shadow(0 0 1.2px rgba(150, 215, 255, 0.95)) drop-shadow(0 0 5px rgba(80, 160, 255, 0.55))'

/** Small deterministic random, so the stardust sits in the same places on every visit. */
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}
const easeOut = (u: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, u)), 3)
const easeBack = (u: number) => {
  const v = Math.min(1, Math.max(0, u)) - 1
  return 1 + 2.2 * v * v * v + 1.2 * v * v
}

let geo: Stroke[] | null = null
/** Sample every stroke's Bézier chain into points with normals, arc length and a taper profile (once per page). */
function geometry() {
  if (geo) return geo
  const n = CAP_STROKES.length
  geo = CAP_STROKES.map((a, idx) => {
    const flags = a[0]
    const pts: number[] = [a[1], a[2]]
    for (let k = 3; k + 5 < a.length; k += 6) {
      const x0 = pts[pts.length - 2]
      const y0 = pts[pts.length - 1]
      const c1x = a[k], c1y = a[k + 1], c2x = a[k + 2], c2y = a[k + 3], x3 = a[k + 4], y3 = a[k + 5]
      const rough = Math.hypot(c1x - x0, c1y - y0) + Math.hypot(c2x - c1x, c2y - c1y) + Math.hypot(x3 - c2x, y3 - c2y)
      const steps = Math.max(2, Math.ceil(rough / STEP))
      for (let j = 1; j <= steps; j++) {
        const t = j / steps
        const mt = 1 - t
        pts.push(
          mt * mt * mt * x0 + 3 * mt * mt * t * c1x + 3 * mt * t * t * c2x + t * t * t * x3,
          mt * mt * mt * y0 + 3 * mt * mt * t * c1y + 3 * mt * t * t * c2y + t * t * t * y3,
        )
      }
    }
    const m = pts.length / 2
    const x = new Float32Array(m), y = new Float32Array(m), s = new Float32Array(m)
    const nx = new Float32Array(m), ny = new Float32Array(m), f = new Float32Array(m)
    for (let i = 0; i < m; i++) {
      x[i] = pts[2 * i]
      y[i] = pts[2 * i + 1]
      if (i) s[i] = s[i - 1] + Math.hypot(x[i] - x[i - 1], y[i] - y[i - 1])
    }
    for (let i = 0; i < m; i++) {
      const a0 = Math.max(0, i - 1), a1 = Math.min(m - 1, i + 1)
      const dx = x[a1] - x[a0], dy = y[a1] - y[a0]
      const l = Math.hypot(dx, dy) || 1
      nx[i] = -dy / l
      ny[i] = dx / l
    }
    const len = s[m - 1]
    const taper0 = !!(flags & 1), taper1 = !!(flags & 2)
    const reach = Math.min(TAPER, len * 0.45)
    // a free end narrows to a fine point (ease-out, so it stays slim for a while before swelling)
    const tip = (d: number) => (d >= reach ? 1 : 0.06 + 0.94 * (1 - Math.pow(1 - d / reach, 2)))
    for (let i = 0; i < m; i++) {
      let w = 1
      if (taper0) w = Math.min(w, tip(s[i]))
      if (taper1) w = Math.min(w, tip(len - s[i]))
      // a slight swell along longer lines, like a brush
      if (len > 80) w *= 0.86 + 0.14 * Math.sin((Math.PI * s[i]) / len)
      f[i] = w
    }
    return {
      x, y, nx, ny, s, f, len, closed: !!(flags & 4), taper0, taper1,
      delay: (idx / n) * DRAW_SPREAD,
      dur: 0.6 + Math.min(1.1, len / 240),
    }
  })
  return geo
}

/** Outline of a stroke up to length `upTo`, as one filled shape; round ends where it does not taper. */
function strokeShape(ctx: CanvasRenderingContext2D, g: Stroke, hw: number, upTo: number) {
  const m = g.x.length
  let k = m - 1
  if (upTo < g.len) {
    let lo = 0, hi = m - 1
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1
      if (g.s[mid] <= upTo) lo = mid
      else hi = mid - 1
    }
    k = lo
    if (k < 1) return
  }
  ctx.beginPath()
  ctx.moveTo(g.x[0] + g.nx[0] * g.f[0] * hw, g.y[0] + g.ny[0] * g.f[0] * hw)
  for (let i = 1; i <= k; i++) ctx.lineTo(g.x[i] + g.nx[i] * g.f[i] * hw, g.y[i] + g.ny[i] * g.f[i] * hw)
  for (let i = k; i >= 0; i--) ctx.lineTo(g.x[i] - g.nx[i] * g.f[i] * hw, g.y[i] - g.ny[i] * g.f[i] * hw)
  ctx.closePath()
  ctx.fill()
  // round caps (all drawn the same way round, so they merge without holes)
  ctx.beginPath()
  if (!g.taper0) {
    const r = g.f[0] * hw
    ctx.moveTo(g.x[0] + r, g.y[0])
    ctx.arc(g.x[0], g.y[0], r, 0, Math.PI * 2)
  }
  if (k < m - 1 || !g.taper1) {
    const r = g.f[k] * hw
    ctx.moveTo(g.x[k] + r, g.y[k])
    ctx.arc(g.x[k], g.y[k], r, 0, Math.PI * 2)
  }
  ctx.fill()
}

function starShape(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, ri: number, rot: number) {
  ctx.beginPath()
  for (let k = 0; k < 10; k++) {
    const a = (rot * Math.PI) / 180 + (k * Math.PI) / 5
    const rr = k % 2 ? ri : r
    if (k) ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr)
    else ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr)
  }
  ctx.closePath()
}

/** A soft round glow, white at the centre: drawn once and stamped for every twinkle. */
function glowSprite(size: number, inner: string, outer: string) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')!
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  gr.addColorStop(0, inner)
  gr.addColorStop(0.18, inner)
  gr.addColorStop(0.32, outer)
  gr.addColorStop(1, 'rgba(80, 150, 255, 0)')
  g.fillStyle = gr
  g.fillRect(0, 0, size, size)
  return c
}

/** A four-point sparkle with a soft glow, for the occasional flare. */
function sparkleSprite(size: number) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')!
  const h = size / 2
  const halo = g.createRadialGradient(h, h, 0, h, h, h * 0.55)
  halo.addColorStop(0, 'rgba(200, 230, 255, 0.55)')
  halo.addColorStop(1, 'rgba(120, 180, 255, 0)')
  g.fillStyle = halo
  g.fillRect(0, 0, size, size)
  g.fillStyle = '#FFFFFF'
  g.beginPath()
  const w = size * 0.035
  g.moveTo(h, 0)
  g.quadraticCurveTo(h + w, h - w, size, h)
  g.quadraticCurveTo(h + w, h + w, h, size)
  g.quadraticCurveTo(h - w, h + w, 0, h)
  g.quadraticCurveTo(h - w, h - w, h, 0)
  g.fill()
  return c
}

export default function CapricornLine({ className = '' }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const lineRef = useRef<HTMLCanvasElement>(null)
  const fxRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const lc = lineRef.current
    const fc = fxRef.current
    const lctx = lc?.getContext('2d')
    const fctx = fc?.getContext('2d')
    if (!wrap || !lc || !fc || !lctx || !fctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const strokes = geometry()
    const rand = rng(29)

    // stardust: tiny stars along the lines, and a faint scatter around the figure
    const glints: Glint[] = []
    strokes.forEach((g, si) => {
      let at = rand() * 40
      while (at < g.len) {
        let i = 0
        while (i < g.s.length - 1 && g.s[i] < at) i++
        glints.push({ x: g.x[i], y: g.y[i], stroke: si, at, r: 0.55 + rand() * 0.75, a: 0.45 + rand() * 0.5, fq: 0.6 + rand() * 1.6, ph: rand() * 6.3 })
        at += 48 + rand() * 60
      }
    })
    const dust: Dust[] = Array.from({ length: 90 }, () => ({
      x: rand() * CAP_W,
      y: rand() * CAP_H,
      r: 0.35 + rand() * 0.7,
      a: 0.12 + rand() * 0.38,
      fq: 0.25 + rand() * 0.9,
      ph: rand() * 6.3,
    }))
    const flares: { g: Glint; born: number; life: number; size: number }[] = []
    let nextFlare = 2.4

    let dpr = 1
    let scale = 1 // css px per drawing unit
    let cssW = 0
    let cssH = 0
    let glintImg: HTMLCanvasElement | null = null
    let haloImg: HTMLCanvasElement | null = null
    let sparkImg: HTMLCanvasElement | null = null

    const size = () => {
      const r = wrap.getBoundingClientRect()
      if (!r.width || !r.height) return false
      cssW = r.width
      cssH = r.height
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      scale = cssW / CAP_W
      for (const c of [lc, fc]) {
        c.width = Math.round(cssW * dpr)
        c.height = Math.round(cssH * dpr)
      }
      glintImg = glowSprite(Math.round(24 * dpr), 'rgba(255, 255, 255, 1)', 'rgba(170, 215, 255, 0.35)')
      haloImg = glowSprite(Math.round(160 * dpr), 'rgba(235, 242, 255, 0.5)', 'rgba(150, 190, 255, 0.22)')
      sparkImg = sparkleSprite(Math.round(48 * dpr))
      return true
    }

    // ---------- the lines, stars and constellation (static once the intro is over) ----------
    const drawLines = (t: number) => {
      lctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0)
      lctx.clearRect(0, 0, CAP_W, CAP_H)
      // line width in screen pixels, a touch finer on small screens
      const px = Math.min(1.45, Math.max(1.05, cssH / 250))
      const hw = px / 2 / scale
      lctx.fillStyle = LINE
      for (const g of strokes) {
        const p = easeOut((t - g.delay) / g.dur)
        if (p <= 0) continue
        strokeShape(lctx, g, hw, p >= 1 ? g.len : g.len * p)
      }
      // constellation lines link up star by star
      lctx.strokeStyle = 'rgba(255, 252, 244, 0.8)'
      lctx.lineWidth = 0.95 / scale
      lctx.lineCap = 'round'
      CAP_LINES.forEach(([a, b], i) => {
        const p = easeOut((t - LINES_AT - i * 0.13) / 0.55)
        if (p <= 0) return
        const A = CAP_STARS[a], B = CAP_STARS[b]
        lctx.beginPath()
        lctx.moveTo(A.x, A.y)
        lctx.lineTo(A.x + (B.x - A.x) * p, A.y + (B.y - A.y) * p)
        lctx.stroke()
      })
      // the stars themselves, a little finer than in the reference
      lctx.fillStyle = '#FFFBF0'
      lctx.strokeStyle = '#FFFBF0'
      lctx.lineJoin = 'round'
      lctx.lineWidth = 1.6 / scale
      CAP_STARS.forEach((st, i) => {
        const p = easeBack((t - STARS_AT - i * 0.11) / 0.6)
        if (p <= 0) return
        starShape(lctx, st.x, st.y, st.r * 0.86 * p, st.ri * 0.86 * p, st.rot)
        lctx.fill()
        lctx.stroke()
      })
    }

    // ---------- twinkles: halos, stardust, flares ----------
    const drawFx = (t: number, still = false) => {
      fctx.setTransform(1, 0, 0, 1, 0, 0)
      fctx.clearRect(0, 0, fc.width, fc.height)
      if (!glintImg || !haloImg || !sparkImg) return
      fctx.globalCompositeOperation = 'lighter'
      const k = dpr * scale // device px per drawing unit
      const tw = (fq: number, ph: number) => (still ? 0.75 : 0.55 + 0.45 * Math.sin(t * fq + ph))

      // halos around the constellation's stars, with long faint rays on the brightest
      CAP_STARS.forEach((st, i) => {
        const p = Math.min(1, Math.max(0, (t - STARS_AT - i * 0.11) / 0.9))
        if (p <= 0) return
        const a = p * (0.6 + 0.4 * tw(0.9 + i * 0.13, i * 1.7))
        const R = st.r * 3.4 * k
        fctx.globalAlpha = a
        fctx.drawImage(haloImg!, st.x * k - R, st.y * k - R, R * 2, R * 2)
        if (st.r >= 18) {
          const L = st.r * 2.6 * k
          const g = fctx.createLinearGradient(st.x * k - L, 0, st.x * k + L, 0)
          g.addColorStop(0, 'rgba(190, 220, 255, 0)')
          g.addColorStop(0.5, 'rgba(235, 245, 255, 0.55)')
          g.addColorStop(1, 'rgba(190, 220, 255, 0)')
          fctx.fillStyle = g
          fctx.fillRect(st.x * k - L, st.y * k - 0.5 * dpr, L * 2, dpr)
          const gv = fctx.createLinearGradient(0, st.y * k - L, 0, st.y * k + L)
          gv.addColorStop(0, 'rgba(190, 220, 255, 0)')
          gv.addColorStop(0.5, 'rgba(235, 245, 255, 0.55)')
          gv.addColorStop(1, 'rgba(190, 220, 255, 0)')
          fctx.fillStyle = gv
          fctx.fillRect(st.x * k - 0.5 * dpr, st.y * k - L, dpr, L * 2)
        }
      })

      // faint stardust around the figure
      const dustIn = still ? 1 : Math.min(1, Math.max(0, (t - 0.4) / 2))
      for (const d of dust) {
        const a = d.a * tw(d.fq, d.ph) * dustIn
        if (a < 0.02) continue
        const R = d.r * 3.2 * dpr
        fctx.globalAlpha = a
        fctx.drawImage(glintImg!, d.x * k - R, d.y * k - R, R * 2, R * 2)
      }

      // tiny stars along the lines, appearing as each line is drawn past them
      for (const g of glints) {
        const st = strokes[g.stroke]
        const drawn = still ? st.len : st.len * easeOut((t - st.delay) / st.dur)
        if (drawn < g.at) continue
        const fade = still ? 1 : Math.min(1, (drawn - g.at) / 30)
        const a = g.a * tw(g.fq, g.ph) * fade
        const R = g.r * 3.4 * dpr
        fctx.globalAlpha = a
        fctx.drawImage(glintImg!, g.x * k - R, g.y * k - R, R * 2, R * 2)
      }

      // now and then a star on the lines flares into a sparkle
      if (!still) {
        if (t > nextFlare) {
          const g = glints[Math.floor(Math.random() * glints.length)]
          flares.push({ g, born: t, life: 1.2 + Math.random() * 0.6, size: 9 + Math.random() * 7 })
          nextFlare = t + 0.45 + Math.random() * 0.9
        }
        for (let i = flares.length - 1; i >= 0; i--) {
          const fl = flares[i]
          const u = (t - fl.born) / fl.life
          if (u >= 1) {
            flares.splice(i, 1)
            continue
          }
          const e = Math.sin(Math.PI * u)
          const S = fl.size * e * dpr
          fctx.globalAlpha = 0.95 * e
          fctx.drawImage(sparkImg!, fl.g.x * k - S, fl.g.y * k - S, S * 2, S * 2)
        }
      }
      fctx.globalAlpha = 1
      fctx.globalCompositeOperation = 'source-over'
    }

    // ---------- timing ----------
    let start = -1 // when the intro began (seconds), -1 until the figure is first seen
    let introDone = reduce
    let raf = 0
    let last = 0
    let visible = false
    const now = () => performance.now() / 1000

    const render = () => {
      if (!size()) return
      if (reduce || introDone) {
        drawLines(INTRO_END + 10)
        drawFx(reduce ? 0 : now(), reduce)
      } else if (start >= 0) {
        const t = now() - start
        drawLines(t)
        drawFx(t)
      }
    }

    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop)
      const t = ms / 1000
      if (!introDone) {
        const it = t - start
        drawLines(it)
        drawFx(it)
        if (it > INTRO_END) {
          introDone = true
          drawLines(INTRO_END + 10)
        }
        return
      }
      // after the intro only the twinkles move, at about 30 frames a second
      if (ms - last < 32) return
      last = ms
      drawFx(t - Math.max(0, start))
    }
    const run = () => {
      cancelAnimationFrame(raf)
      if (reduce || !visible || document.hidden) return
      raf = requestAnimationFrame(loop)
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible && start < 0) start = now()
        run()
      },
      { threshold: 0.15 },
    )
    io.observe(wrap)
    const ro = new ResizeObserver(render)
    ro.observe(wrap)
    document.addEventListener('visibilitychange', run)
    render()

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', run)
    }
  }, [])

  return (
    <div ref={wrapRef} className={`relative ${className}`} style={{ aspectRatio: `${CAP_W} / ${CAP_H}` }} aria-hidden>
      <canvas ref={lineRef} className="absolute inset-0 h-full w-full" style={{ filter: GLOW }} />
      <canvas ref={fxRef} className="absolute inset-0 h-full w-full" />
    </div>
  )
}
