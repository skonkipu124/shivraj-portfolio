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
 * When it scrolls into view it plays in three acts: the constellation's stars come out and shine, brightest first;
 * one line then links them up, star to star; then the sea-goat grows outward from its face, where the linking line
 * ends. Two canvases: the lines (static once drawn, with a CSS glow), and the twinkles on top, which
 * animate only while the footer is on screen. With reduced motion everything is drawn once, still.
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
  /** where along the stroke it starts to grow (its point nearest the face), and how far that point is from the face */
  s0: number
  d0: number
  delay: number
  dur: number
}
type Glint = { x: number; y: number; stroke: number; at: number; r: number; a: number; fq: number; ph: number }
type Dust = { x: number; y: number; r: number; a: number; fq: number; ph: number }
/** One hop of the linking line, from star a to star b, between times t0 and t1. */
type Leg = { a: number; b: number; t0: number; t1: number }
type Plan = { starAt: number[]; legs: Leg[]; arrive: number[][]; figureAt: number }

const STEP = 1.5 // sample spacing along a stroke, drawing units
const TAPER = 40 // how far a free end runs before the line reaches full width, drawing units

// intro timing, in seconds
const STARS_AT = 0.2 // the first star comes out
const STAR_GAP = 0.17 // between one star and the next
const STAR_POP = 0.6 // a star takes this long to open
const STAR_SHINE = 1.1 // the sparkle as a star comes out
const LINK_PAUSE = 0.25 // after the last star has opened, before the linking line sets off
const FIGURE_PAUSE = 0.2 // after the last link, before the figure starts to draw
const DRAW_SPREAD = 1.6 // over which the figure's strokes start drawing, spreading out from the face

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
const easeInOut = (u: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, u)))
const easeBack = (u: number) => {
  const v = Math.min(1, Math.max(0, u)) - 1
  return 1 + 2.2 * v * v * v + 1.2 * v * v
}

let geo: Stroke[] | null = null
/**
 * Sample every stroke's Bézier chain into points with normals, arc length and a taper profile (once per page). Each
 * stroke grows both ways from its point nearest the face, where the linking line ends, and starts later the further
 * that point is, so the figure spreads outward from the face.
 */
function geometry() {
  if (geo) return geo
  const { legs } = timeline()
  const face = CAP_STARS[legs.length ? legs[legs.length - 1].b : 0]
  const out: Stroke[] = CAP_STROKES.map((a) => {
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
    let i0 = 0
    let d0 = Infinity
    for (let i = 0; i < m; i++) {
      const d = Math.hypot(x[i] - face.x, y[i] - face.y)
      if (d < d0) {
        d0 = d
        i0 = i
      }
    }
    return {
      x, y, nx, ny, s, f, len, closed: !!(flags & 4), taper0, taper1,
      s0: s[i0],
      d0,
      delay: 0,
      dur: 0.5 + Math.min(0.9, len / 300),
    }
  })
  const far = Math.max(...out.map((g) => g.d0)) || 1
  for (const g of out) g.delay = (g.d0 / far) * DRAW_SPREAD
  geo = out
  return geo
}

/** The part of a stroke that is drawn at progress p (0 to 1): it grows both ways from s0 and reaches both ends at 1. */
const span = (g: Stroke, p: number): [number, number] => [g.s0 * (1 - p), g.s0 + (g.len - g.s0) * p]

/**
 * One unbroken route along every constellation line (an Euler path), so a single pen can link the stars one after
 * another. Capricorn's lines make a loop with one spur, so the route sets off from the spur's tip and ends back on
 * the face. Falls back to the lines in their listed order if there is no such route.
 */
function route(): [number, number][] {
  const adj: number[][] = CAP_STARS.map(() => [])
  CAP_LINES.forEach(([a, b], e) => {
    adj[a].push(e)
    adj[b].push(e)
  })
  const odd = adj.flatMap((l, i) => (l.length % 2 ? [i] : []))
  const used = CAP_LINES.map(() => false)
  const stack = [odd.length ? odd[0] : CAP_LINES[0][0]]
  const path: number[] = []
  while (stack.length) {
    const v = stack[stack.length - 1]
    const e = adj[v].find((id) => !used[id])
    if (e === undefined) {
      path.push(v)
      stack.pop()
    } else {
      used[e] = true
      const [a, b] = CAP_LINES[e]
      stack.push(a === v ? b : a)
    }
  }
  path.reverse()
  if (odd.length > 2 || path.length !== CAP_LINES.length + 1) return CAP_LINES.map(([a, b]) => [a, b])
  return path.slice(1).map((b, i) => [path[i], b])
}

let plan: Plan | null = null
/** When each star comes out, when the linking line runs along each leg of its route, and when the figure starts. */
function timeline(): Plan {
  if (plan) return plan
  // the brightest stars come out first, as at dusk
  const order = CAP_STARS.map((_, i) => i).sort((a, b) => CAP_STARS[b].r - CAP_STARS[a].r)
  const starAt: number[] = []
  order.forEach((i, rank) => {
    starAt[i] = STARS_AT + rank * STAR_GAP
  })
  const arrive: number[][] = CAP_STARS.map(() => [])
  let t = STARS_AT + (order.length - 1) * STAR_GAP + STAR_POP + LINK_PAUSE
  const legs = route().map(([a, b]) => {
    const A = CAP_STARS[a]
    const B = CAP_STARS[b]
    const t0 = t
    // a short hop is quick, a long reach across the figure takes a little longer
    t += 0.1 + Math.hypot(B.x - A.x, B.y - A.y) / 950
    arrive[b].push(t)
    return { a, b, t0, t1: t }
  })
  plan = { starAt, legs, arrive, figureAt: t + FIGURE_PAUSE }
  return plan
}

/** Outline of the part of a stroke between arc lengths `from` and `to`, as one filled shape, with round ends
 * wherever it does not taper. */
function strokeShape(ctx: CanvasRenderingContext2D, g: Stroke, hw: number, from: number, to: number) {
  const m = g.x.length
  let lo = 0
  let hi = m - 1
  if (from > 0) {
    // first sample at or after `from`
    let a = 0, b = m - 1
    while (a < b) {
      const mid = (a + b) >> 1
      if (g.s[mid] < from) a = mid + 1
      else b = mid
    }
    lo = a
  }
  if (to < g.len) {
    // last sample at or before `to`
    let a = 0, b = m - 1
    while (a < b) {
      const mid = (a + b + 1) >> 1
      if (g.s[mid] <= to) a = mid
      else b = mid - 1
    }
    hi = a
  }
  if (hi - lo < 1) return
  ctx.beginPath()
  ctx.moveTo(g.x[lo] + g.nx[lo] * g.f[lo] * hw, g.y[lo] + g.ny[lo] * g.f[lo] * hw)
  for (let i = lo + 1; i <= hi; i++) ctx.lineTo(g.x[i] + g.nx[i] * g.f[i] * hw, g.y[i] + g.ny[i] * g.f[i] * hw)
  for (let i = hi; i >= lo; i--) ctx.lineTo(g.x[i] - g.nx[i] * g.f[i] * hw, g.y[i] - g.ny[i] * g.f[i] * hw)
  ctx.closePath()
  ctx.fill()
  // round caps (all drawn the same way round, so they merge without holes)
  ctx.beginPath()
  if (lo > 0 || !g.taper0) {
    const r = g.f[lo] * hw
    ctx.moveTo(g.x[lo] + r, g.y[lo])
    ctx.arc(g.x[lo], g.y[lo], r, 0, Math.PI * 2)
  }
  if (hi < m - 1 || !g.taper1) {
    const r = g.f[hi] * hw
    ctx.moveTo(g.x[hi] + r, g.y[hi])
    ctx.arc(g.x[hi], g.y[hi], r, 0, Math.PI * 2)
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

/** A long, thin four-point flare that fades toward its tips: a star shining as it comes out. */
function flareSprite(size: number) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')!
  const h = size / 2
  const halo = g.createRadialGradient(h, h, 0, h, h, h * 0.4)
  halo.addColorStop(0, 'rgba(210, 235, 255, 0.5)')
  halo.addColorStop(1, 'rgba(120, 180, 255, 0)')
  g.fillStyle = halo
  g.fillRect(0, 0, size, size)
  const rays = g.createRadialGradient(h, h, 0, h, h, h)
  rays.addColorStop(0, 'rgba(255, 255, 255, 1)')
  rays.addColorStop(0.35, 'rgba(225, 240, 255, 0.75)')
  rays.addColorStop(1, 'rgba(160, 205, 255, 0)')
  g.fillStyle = rays
  const w = size * 0.012
  g.beginPath()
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
    const tl = timeline()
    const introEnd = tl.figureAt + Math.max(...strokes.map((g) => g.delay + g.dur)) + 0.1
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
    let nextFlare = tl.figureAt + 1

    let dpr = 1
    let scale = 1 // css px per drawing unit
    let cssW = 0
    let cssH = 0
    let glintImg: HTMLCanvasElement | null = null
    let haloImg: HTMLCanvasElement | null = null
    let sparkImg: HTMLCanvasElement | null = null
    let flareImg: HTMLCanvasElement | null = null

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
      flareImg = flareSprite(Math.round(160 * dpr))
      return true
    }

    // ---------- the figure, the linking line and the stars (static once the intro is over) ----------
    // Painted bottom to top, so in the reverse order of the intro: stars come out first, the line links them,
    // and the figure draws in last.
    const drawLines = (t: number) => {
      lctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0)
      lctx.clearRect(0, 0, CAP_W, CAP_H)
      // line width in screen pixels, a touch finer on small screens
      const px = Math.min(1.45, Math.max(1.05, cssH / 250))
      const hw = px / 2 / scale
      const ft = t - tl.figureAt
      lctx.fillStyle = LINE
      for (const g of strokes) {
        const p = easeOut((ft - g.delay) / g.dur)
        if (p <= 0) continue
        if (p >= 1) strokeShape(lctx, g, hw, 0, g.len)
        else strokeShape(lctx, g, hw, ...span(g, p))
      }
      // one line links the stars, leg by leg, easing into each star
      lctx.strokeStyle = 'rgba(255, 252, 244, 0.8)'
      lctx.lineWidth = 0.95 / scale
      lctx.lineCap = 'round'
      for (const leg of tl.legs) {
        if (t <= leg.t0) break
        const p = easeInOut((t - leg.t0) / (leg.t1 - leg.t0))
        const A = CAP_STARS[leg.a]
        const B = CAP_STARS[leg.b]
        lctx.beginPath()
        lctx.moveTo(A.x, A.y)
        lctx.lineTo(A.x + (B.x - A.x) * p, A.y + (B.y - A.y) * p)
        lctx.stroke()
      }
      // the stars themselves, a little finer than in the reference
      lctx.fillStyle = '#FFFBF0'
      lctx.strokeStyle = '#FFFBF0'
      lctx.lineJoin = 'round'
      lctx.lineWidth = 1.6 / scale
      CAP_STARS.forEach((st, i) => {
        const p = easeBack((t - tl.starAt[i]) / STAR_POP)
        if (p <= 0) return
        starShape(lctx, st.x, st.y, st.r * 0.86 * p, st.ri * 0.86 * p, st.rot)
        lctx.fill()
        lctx.stroke()
      })
    }

    // ---------- twinkles: halos, stardust, the pen tip, flares ----------
    const drawFx = (t: number, still = false) => {
      fctx.setTransform(1, 0, 0, 1, 0, 0)
      fctx.clearRect(0, 0, fc.width, fc.height)
      if (!glintImg || !haloImg || !sparkImg || !flareImg) return
      fctx.globalCompositeOperation = 'lighter'
      const k = dpr * scale // device px per drawing unit
      const tw = (fq: number, ph: number) => (still ? 0.75 : 0.55 + 0.45 * Math.sin(t * fq + ph))
      const ft = t - tl.figureAt

      // faint stardust: the sky fills in as the stars come out
      const dustIn = still ? 1 : Math.min(1, Math.max(0, (t - STARS_AT) / 2.2))
      for (const d of dust) {
        const a = d.a * tw(d.fq, d.ph) * dustIn
        if (a < 0.02) continue
        const R = d.r * 3.2 * dpr
        fctx.globalAlpha = a
        fctx.drawImage(glintImg, d.x * k - R, d.y * k - R, R * 2, R * 2)
      }

      // the constellation's stars: a halo, faint rays on the bright ones, and a flare as each one comes out and
      // again when the linking line reaches it
      CAP_STARS.forEach((st, i) => {
        const since = t - tl.starAt[i]
        if (since <= 0) return
        let pulse = 0
        if (!still) {
          for (const at of tl.arrive[i]) {
            const u = (t - at) / 0.8
            if (u >= 0 && u < 1) pulse = Math.max(pulse, (1 - u) * (1 - u))
          }
        }
        const shine = still || since >= STAR_SHINE ? 0 : Math.sin((Math.PI * since) / STAR_SHINE)
        const flare = Math.max(shine, 0.75 * pulse)
        const a = Math.min(1, Math.min(1, since / 0.9) * (0.6 + 0.4 * tw(0.9 + i * 0.13, i * 1.7)) + 0.45 * flare)
        const R = st.r * (3.4 + 1.1 * flare) * k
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
        if (flare > 0.02) {
          const S = st.r * 3.2 * k * flare
          fctx.globalAlpha = Math.min(1, flare)
          fctx.drawImage(flareImg!, st.x * k - S, st.y * k - S, S * 2, S * 2)
        }
      })

      if (!still) {
        // a bright point leads the linking line from star to star
        const leg = tl.legs.find((l) => t >= l.t0 && t < l.t1)
        if (leg) {
          const p = easeInOut((t - leg.t0) / (leg.t1 - leg.t0))
          const A = CAP_STARS[leg.a]
          const B = CAP_STARS[leg.b]
          const R = 7 * dpr
          fctx.globalAlpha = 0.95
          fctx.drawImage(glintImg, (A.x + (B.x - A.x) * p) * k - R, (A.y + (B.y - A.y) * p) * k - R, R * 2, R * 2)
        }
      }

      // tiny stars along the figure's lines, appearing as each line grows past them
      for (const g of glints) {
        let fade = 1
        if (!still) {
          const st = strokes[g.stroke]
          const p = easeOut((ft - st.delay) / st.dur)
          if (p <= 0) continue
          const [from, to] = span(st, p)
          const past = g.at >= st.s0 ? to - g.at : g.at - from
          if (past < 0) continue
          fade = Math.min(1, past / 30)
        }
        const a = g.a * tw(g.fq, g.ph) * fade
        const R = g.r * 3.4 * dpr
        fctx.globalAlpha = a
        fctx.drawImage(glintImg, g.x * k - R, g.y * k - R, R * 2, R * 2)
      }

      // now and then a star on the drawn lines flares into a sparkle
      if (!still) {
        if (t > nextFlare) {
          for (let tries = 0; tries < 8; tries++) {
            const g = glints[Math.floor(Math.random() * glints.length)]
            const st = strokes[g.stroke]
            if (ft < st.delay + st.dur) continue
            flares.push({ g, born: t, life: 1.2 + Math.random() * 0.6, size: 9 + Math.random() * 7 })
            break
          }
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
          fctx.drawImage(sparkImg, fl.g.x * k - S, fl.g.y * k - S, S * 2, S * 2)
        }
      }
      fctx.globalAlpha = 1
      fctx.globalCompositeOperation = 'source-over'
    }

    // ---------- timing ----------
    let started = false // the intro starts the first time a good part of the figure is in view
    let clock = 0 // seconds of intro played; the clock only runs while the figure is on screen
    let prev = -1
    let introDone = reduce
    let raf = 0
    let last = 0
    let visible = false

    const render = () => {
      if (!size()) return
      if (reduce) {
        drawLines(introEnd)
        drawFx(introEnd, true)
      } else if (introDone) {
        drawLines(introEnd)
        drawFx(clock)
      } else if (started) {
        drawLines(clock)
        drawFx(clock)
      }
    }

    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop)
      const sec = ms / 1000
      if (prev >= 0) clock += Math.min(0.1, sec - prev)
      prev = sec
      if (!introDone) {
        drawLines(clock)
        drawFx(clock)
        if (clock > introEnd) {
          introDone = true
          drawLines(introEnd)
        }
        return
      }
      // after the intro only the twinkles move, at about 30 frames a second
      if (ms - last < 32) return
      last = ms
      drawFx(clock)
    }
    const run = () => {
      cancelAnimationFrame(raf)
      prev = -1
      if (reduce || !started || !visible || document.hidden) return
      raf = requestAnimationFrame(loop)
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        // wait until a good part of the figure is in view, so the first stars are not missed
        if (entry.intersectionRatio >= 0.35) started = true
        run()
      },
      { threshold: [0, 0.4] },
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
