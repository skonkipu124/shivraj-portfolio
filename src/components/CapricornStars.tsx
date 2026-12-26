import { useEffect, useRef } from 'react'

/**
 * Capricorn as a star system, for the dark-mode footer. When it scrolls into view the stars come out and shine,
 * brightest first; then one line links them up, star to star, and each star flares as the line reaches it. After that
 * they twinkle over faint stardust, and now and then one of the tiny stars flares.
 *
 * Two canvases: the stars and their line (static once drawn, with a CSS glow), and the twinkles on top, which animate
 * only while the footer is on screen. They reach a little past the component's box, so no glow is ever cut off. With
 * reduced motion everything is drawn once, still.
 */

/** Where the stars sit (drawing units), their outer and inner radius, and their turn in degrees. */
const STARS = [
  { x: 742.8, y: 238.0, r: 19.8, ri: 12.2, rot: -30.8 },
  { x: 686.5, y: 316.1, r: 29.8, ri: 17.0, rot: -26.5 },
  { x: 155.9, y: 408.3, r: 28.0, ri: 16.8, rot: -35.8 },
  { x: 382.9, y: 415.1, r: 18.5, ri: 11.5, rot: -30.8 },
  { x: 78.0, y: 431.7, r: 19.2, ri: 11.8, rot: -30.5 },
  { x: 159.4, y: 486.8, r: 12.7, ri: 7.2, rot: 35.0 },
  { x: 246.6, y: 560.6, r: 20.0, ri: 12.2, rot: -28.9 },
  { x: 488.9, y: 611.9, r: 10.5, ri: 6.5, rot: -28.8 },
  { x: 444.2, y: 648.8, r: 18.8, ri: 11.8, rot: -29.7 },
]
/** Which stars are joined. */
const LINKS: [number, number][] = [[0, 1], [1, 3], [1, 7], [2, 3], [2, 4], [4, 5], [5, 6], [6, 8], [7, 8]]

/** the part of the drawing to fit into the box: the stars, with a little air around them */
const VIEW = { x: 410.4, y: 443.4, w: 730, h: 480 }
/** css px the canvases reach past the box on every side */
const BLEED = 48

/** a tiny star; x and y are fractions of the canvas */
type Dust = { x: number; y: number; r: number; a: number; fq: number; ph: number }
/** One hop of the linking line, from star a to star b, between times t0 and t1. */
type Leg = { a: number; b: number; t0: number; t1: number }
type Plan = { starAt: number[]; legs: Leg[]; arrive: number[][]; end: number }

// intro timing, in seconds
const STARS_AT = 0.2 // the first star comes out
const STAR_GAP = 0.17 // between one star and the next
const STAR_POP = 0.6 // a star takes this long to open
const STAR_SHINE = 1.1 // the sparkle as a star comes out
const LINK_PAUSE = 0.25 // after the last star has opened, before the linking line sets off

const GLOW = 'drop-shadow(0 0 1.2px rgba(150, 215, 255, 0.95)) drop-shadow(0 0 5px rgba(80, 160, 255, 0.55))'

/** Small deterministic random, so the stardust sits in the same places on every visit. */
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}
const easeInOut = (u: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, u)))
const easeBack = (u: number) => {
  const v = Math.min(1, Math.max(0, u)) - 1
  return 1 + 2.2 * v * v * v + 1.2 * v * v
}

/**
 * One unbroken route along every constellation line (an Euler path), so a single pen can link the stars one after
 * another. Capricorn's lines make a loop with one spur, so the route sets off from the spur's tip and ends back
 * where the loop closes. Falls back to the lines in their listed order if there is no such route.
 */
function route(): [number, number][] {
  const adj: number[][] = STARS.map(() => [])
  LINKS.forEach(([a, b], e) => {
    adj[a].push(e)
    adj[b].push(e)
  })
  const odd = adj.flatMap((l, i) => (l.length % 2 ? [i] : []))
  const used = LINKS.map(() => false)
  const stack = [odd.length ? odd[0] : LINKS[0][0]]
  const path: number[] = []
  while (stack.length) {
    const v = stack[stack.length - 1]
    const e = adj[v].find((id) => !used[id])
    if (e === undefined) {
      path.push(v)
      stack.pop()
    } else {
      used[e] = true
      const [a, b] = LINKS[e]
      stack.push(a === v ? b : a)
    }
  }
  path.reverse()
  if (odd.length > 2 || path.length !== LINKS.length + 1) return LINKS.map(([a, b]) => [a, b])
  return path.slice(1).map((b, i) => [path[i], b])
}

let plan: Plan | null = null
/** When each star comes out, when the linking line runs along each leg of its route, and when it is all done. */
function timeline(): Plan {
  if (plan) return plan
  // the brightest stars come out first, as at dusk
  const order = STARS.map((_, i) => i).sort((a, b) => STARS[b].r - STARS[a].r)
  const starAt: number[] = []
  order.forEach((i, rank) => {
    starAt[i] = STARS_AT + rank * STAR_GAP
  })
  const arrive: number[][] = STARS.map(() => [])
  let t = STARS_AT + (order.length - 1) * STAR_GAP + STAR_POP + LINK_PAUSE
  const legs = route().map(([a, b]) => {
    const A = STARS[a]
    const B = STARS[b]
    const t0 = t
    // a short hop is quick, a long reach takes a little longer
    t += 0.1 + Math.hypot(B.x - A.x, B.y - A.y) / 950
    arrive[b].push(t)
    return { a, b, t0, t1: t }
  })
  plan = { starAt, legs, arrive, end: t + 0.9 }
  return plan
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

export default function CapricornStars({ className = '' }: { className?: string }) {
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
    const tl = timeline()
    const introEnd = tl.end
    const rand = rng(29)

    // stardust: a faint scatter around the stars
    const dust: Dust[] = Array.from({ length: 90 }, () => ({
      x: rand(),
      y: rand(),
      r: 0.35 + rand() * 0.7,
      a: 0.12 + rand() * 0.38,
      fq: 0.25 + rand() * 0.9,
      ph: rand() * 6.3,
    }))
    const flares: { d: Dust; born: number; life: number; size: number }[] = []
    let nextFlare = tl.end + 0.5

    let dpr = 1
    let scale = 1 // css px per drawing unit
    let ox = 0 // where the drawing's origin falls on the canvas, css px
    let oy = 0
    let glintImg: HTMLCanvasElement | null = null
    let haloImg: HTMLCanvasElement | null = null
    let sparkImg: HTMLCanvasElement | null = null
    let flareImg: HTMLCanvasElement | null = null

    const size = () => {
      const r = wrap.getBoundingClientRect()
      if (!r.width || !r.height) return false
      const cssW = r.width + BLEED * 2
      const cssH = r.height + BLEED * 2
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      scale = Math.min(r.width / VIEW.w, r.height / VIEW.h)
      ox = cssW / 2 - VIEW.x * scale
      oy = cssH / 2 - VIEW.y * scale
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

    // ---------- the linking line, then the stars over it (static once the intro is over) ----------
    const drawLines = (t: number) => {
      lctx.setTransform(1, 0, 0, 1, 0, 0)
      lctx.clearRect(0, 0, lc.width, lc.height)
      lctx.setTransform(dpr * scale, 0, 0, dpr * scale, ox * dpr, oy * dpr)
      // one line links the stars, leg by leg, easing into each star
      lctx.strokeStyle = 'rgba(255, 252, 244, 0.8)'
      lctx.lineWidth = 0.95 / scale
      lctx.lineCap = 'round'
      for (const leg of tl.legs) {
        if (t <= leg.t0) break
        const p = easeInOut((t - leg.t0) / (leg.t1 - leg.t0))
        const A = STARS[leg.a]
        const B = STARS[leg.b]
        lctx.beginPath()
        lctx.moveTo(A.x, A.y)
        lctx.lineTo(A.x + (B.x - A.x) * p, A.y + (B.y - A.y) * p)
        lctx.stroke()
      }
      // the stars themselves
      lctx.fillStyle = '#FFFBF0'
      lctx.strokeStyle = '#FFFBF0'
      lctx.lineJoin = 'round'
      lctx.lineWidth = 1.6 / scale
      STARS.forEach((st, i) => {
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
      const X = (x: number) => (ox + x * scale) * dpr
      const Y = (y: number) => (oy + y * scale) * dpr

      // faint stardust: the sky fills in as the stars come out
      const dustIn = still ? 1 : Math.min(1, Math.max(0, (t - STARS_AT) / 2.2))
      for (const d of dust) {
        const a = d.a * tw(d.fq, d.ph) * dustIn
        if (a < 0.02) continue
        const R = d.r * 3.2 * dpr
        fctx.globalAlpha = a
        fctx.drawImage(glintImg, d.x * fc.width - R, d.y * fc.height - R, R * 2, R * 2)
      }

      // the constellation's stars: a halo, faint rays on the bright ones, and a flare as each one comes out and
      // again when the linking line reaches it
      STARS.forEach((st, i) => {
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
        fctx.drawImage(haloImg!, X(st.x) - R, Y(st.y) - R, R * 2, R * 2)
        if (st.r >= 18) {
          const L = st.r * 2.6 * k
          const g = fctx.createLinearGradient(X(st.x) - L, 0, X(st.x) + L, 0)
          g.addColorStop(0, 'rgba(190, 220, 255, 0)')
          g.addColorStop(0.5, 'rgba(235, 245, 255, 0.55)')
          g.addColorStop(1, 'rgba(190, 220, 255, 0)')
          fctx.fillStyle = g
          fctx.fillRect(X(st.x) - L, Y(st.y) - 0.5 * dpr, L * 2, dpr)
          const gv = fctx.createLinearGradient(0, Y(st.y) - L, 0, Y(st.y) + L)
          gv.addColorStop(0, 'rgba(190, 220, 255, 0)')
          gv.addColorStop(0.5, 'rgba(235, 245, 255, 0.55)')
          gv.addColorStop(1, 'rgba(190, 220, 255, 0)')
          fctx.fillStyle = gv
          fctx.fillRect(X(st.x) - 0.5 * dpr, Y(st.y) - L, dpr, L * 2)
        }
        if (flare > 0.02) {
          const S = st.r * 3.2 * k * flare
          fctx.globalAlpha = Math.min(1, flare)
          fctx.drawImage(flareImg!, X(st.x) - S, Y(st.y) - S, S * 2, S * 2)
        }
      })

      if (!still) {
        // a bright point leads the linking line from star to star
        const leg = tl.legs.find((l) => t >= l.t0 && t < l.t1)
        if (leg) {
          const p = easeInOut((t - leg.t0) / (leg.t1 - leg.t0))
          const A = STARS[leg.a]
          const B = STARS[leg.b]
          const R = 7 * dpr
          fctx.globalAlpha = 0.95
          fctx.drawImage(glintImg, X(A.x + (B.x - A.x) * p) - R, Y(A.y + (B.y - A.y) * p) - R, R * 2, R * 2)
        }
      }

      // now and then one of the tiny stars flares into a sparkle
      if (!still) {
        if (t > nextFlare) {
          flares.push({ d: dust[Math.floor(Math.random() * dust.length)], born: t, life: 1.2 + Math.random() * 0.6, size: 5 + Math.random() * 4 })
          nextFlare = t + 0.8 + Math.random() * 1.4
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
          fctx.drawImage(sparkImg, fl.d.x * fc.width - S, fl.d.y * fc.height - S, S * 2, S * 2)
        }
      }
      fctx.globalAlpha = 1
      fctx.globalCompositeOperation = 'source-over'
    }

    // ---------- timing ----------
    let started = false // the intro starts the first time a good part of it is in view
    let clock = 0 // seconds of intro played; the clock only runs while it is on screen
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
        // wait until a good part of it is in view, so the first stars are not missed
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

  const canvas = { inset: -BLEED, width: `calc(100% + ${BLEED * 2}px)`, height: `calc(100% + ${BLEED * 2}px)` }
  return (
    <div ref={wrapRef} className={`relative ${className}`} aria-hidden>
      <canvas ref={lineRef} className="pointer-events-none absolute max-w-none" style={{ ...canvas, filter: GLOW }} />
      <canvas ref={fxRef} className="pointer-events-none absolute max-w-none" style={canvas} />
    </div>
  )
}
