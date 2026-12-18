import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { EASE } from '../../lib/motion'
import * as A from './art'

/**
 * Capricorn, the sea-goat, as a dot-shaded (stipple) illustration for the dark-mode footer.
 *
 * The figure is shaded with thousands of tiny dots in the site's starlight colour, drawn once onto a
 * <canvas>. The real Capricornus stars sit on top as four-point sparkles joined by thin accent lines.
 * When the footer scrolls into view the dots fade in, the lines trace, and the sparkles keep a slow twinkle.
 */

type Dot = [x: number, y: number, r: number, a: number]

// Small seeded random so the dot pattern is identical on every visit.
function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function bbox(d: string) {
  const n = d.match(/-?\d+(\.\d+)?/g)!.map(Number)
  const xs = n.filter((_, i) => i % 2 === 0)
  const ys = n.filter((_, i) => i % 2 === 1)
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }
}

let cache: Dot[] | null = null

/** Builds every dot of the illustration (in the 400 × 600 drawing space). Runs once per page load. */
function buildDots(): Dot[] {
  if (cache) return cache
  const rand = rng(1997)
  const dots: Dot[] = []
  const probe = document.createElement('canvas').getContext('2d')!
  const inside = (p: Path2D, x: number, y: number) => probe.isPointInPath(p, x, y)

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('style', 'position:absolute;width:0;height:0;visibility:hidden')
  document.body.appendChild(svg)
  const pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  svg.appendChild(pathEl)

  /** Dots along a path: an engraved line made of stipple. */
  const along = (d: string, step: number, r: number, a: number, jitter = 0.5, skip?: (x: number, y: number) => boolean) => {
    pathEl.setAttribute('d', d)
    const len = pathEl.getTotalLength()
    for (let l = 0; l <= len; l += step * (0.7 + rand() * 0.6)) {
      const pt = pathEl.getPointAtLength(l)
      const x = pt.x + (rand() - 0.5) * jitter
      const y = pt.y + (rand() - 0.5) * jitter
      if (skip?.(x, y)) continue
      dots.push([x, y, r * (0.8 + rand() * 0.4), a * (0.75 + rand() * 0.25)])
    }
  }

  const shapes = {
    goat: new Path2D(A.GOAT),
    tail: new Path2D(A.TAIL),
    fin: new Path2D(A.FIN),
    hornF: new Path2D(A.HORN_FRONT),
    hornB: new Path2D(A.HORN_BACK),
    ear: new Path2D(A.EAR),
    legF: new Path2D(A.LEG_FRONT),
    legB: new Path2D(A.LEG_BACK),
    rock: new Path2D(A.ROCK),
  }
  const inFigure = (x: number, y: number) =>
    inside(shapes.goat, x, y) || inside(shapes.tail, x, y) || inside(shapes.fin, x, y) ||
    inside(shapes.hornF, x, y) || inside(shapes.hornB, x, y) || inside(shapes.legF, x, y) ||
    inside(shapes.legB, x, y)

  /**
   * Stipple a filled shape. Light comes from the upper left, so dots gather along the lower-right
   * (shadow) edges and thin out toward the lit edges, which gives the shape its volume.
   */
  const fill = (d: string, path: Path2D, density: number, a: number, shade = 9, outline = true) => {
    const b = bbox(d)
    const n = Math.round((b.x1 - b.x0) * (b.y1 - b.y0) * density)
    for (let i = 0; i < n; i++) {
      const x = b.x0 + rand() * (b.x1 - b.x0)
      const y = b.y0 + rand() * (b.y1 - b.y0)
      if (!inside(path, x, y)) continue
      // how much of a ring around the point falls outside the shape: high near any edge (rounds the form)
      let edge = 0
      for (let k = 0; k < 8; k++) {
        const t = (k / 8) * Math.PI * 2
        if (!inside(path, x + Math.cos(t) * shade * 0.8, y + Math.sin(t) * shade * 0.8)) edge += 1 / 8
      }
      const shadow = inside(path, x + shade * 1.3, y + shade * 1.3) ? 0 : 1
      const p = 0.05 + edge * 0.55 + shadow * 0.45
      if (rand() > p) continue
      dots.push([x, y, 0.42 + rand() * 0.3, a * (0.55 + rand() * 0.45)])
    }
    if (outline) along(d, 1.5, 0.55, a * 1.1, 0.6)
  }

  // Halo and axes go first so the figure sits over them; their dots skip anything inside the figure.
  const H = A.HALO
  along(`M ${H.x - H.r} ${H.y} a ${H.r} ${H.r} 0 1 0 ${H.r * 2} 0 a ${H.r} ${H.r} 0 1 0 ${-H.r * 2} 0`, 4.2, 0.6, 0.5, 0, inFigure)
  for (const l of A.AXES) along(`M ${l.x1} ${l.y1} L ${l.x2} ${l.y2}`, 4.2, 0.6, 0.55, 0, inFigure)

  // Rock under the raised hoof: dense on its right (shadow) faces, plus a few crag lines.
  fill(A.ROCK, shapes.rock, 0.42, 0.5, 12)
  for (const d of ['M 56 318 L 50 360 L 42 420 L 36 480', 'M 76 324 L 72 380 L 66 440 L 72 510', 'M 98 396 L 92 450 L 98 520', 'M 46 350 L 60 372 L 72 380', 'M 30 420 L 48 440 L 66 440'])
    along(d, 2, 0.5, 0.5, 0.8)

  // The sea-goat itself.
  fill(A.TAIL, shapes.tail, 0.55, 0.62)
  fill(A.GOAT, shapes.goat, 0.42, 0.62)
  fill(A.LEG_BACK, shapes.legB, 0.7, 0.62, 6)
  fill(A.LEG_FRONT, shapes.legF, 0.7, 0.62, 6)
  fill(A.FIN, shapes.fin, 0.5, 0.58, 6)
  fill(A.HORN_BACK, shapes.hornB, 1.1, 0.72, 4)
  fill(A.HORN_FRONT, shapes.hornF, 1.1, 0.78, 4)
  fill(A.EAR, shapes.ear, 0.9, 0.68, 4)
  fill(A.EYE, new Path2D(A.EYE), 3, 0.95, 2, false)
  for (const d of A.HOOVES) fill(d, new Path2D(d), 2.4, 0.85, 3, false)

  // Ridges across the horns.
  A.HORN_SPINES.forEach((d, h) => {
    pathEl.setAttribute('d', d)
    const len = pathEl.getTotalLength()
    for (let l = 8; l < len - 6; l += 7 - l / len * 3) {
      const p0 = pathEl.getPointAtLength(l - 1)
      const p1 = pathEl.getPointAtLength(l + 1)
      const nx = -(p1.y - p0.y) / 2
      const ny = (p1.x - p0.x) / 2
      const p = pathEl.getPointAtLength(l)
      const w = (h ? 6 : 7) * (1 - (l / len) * 0.75)
      along(`M ${p.x - nx * w} ${p.y - ny * w} Q ${p.x + 2} ${p.y + 2} ${p.x + nx * w} ${p.y + ny * w}`, 1.3, 0.45, 0.85, 0.2)
    }
  })

  // Hair and beard as dotted strokes.
  for (const d of A.MANE) along(d, 1.7, 0.5, 0.7, 0.7)
  for (const d of A.BEARD) along(d, 1.5, 0.5, 0.75, 0.5)
  for (const d of A.FUR) along(d, 2.2, 0.45, 0.5, 0.6)

  // Scales: rows of small arcs across the fish tail, kept inside it.
  for (let y = 300; y < 506; y += 9) {
    for (let x = 196; x < 366; x += 11) {
      const cx = x + ((y / 9) % 2 ? 5.5 : 0)
      if (!inside(shapes.tail, cx, y) || inside(shapes.goat, cx, y - 4)) continue
      along(`M ${cx - 5.5} ${y} Q ${cx} ${y + 7} ${cx + 5.5} ${y}`, 1.4, 0.42, 0.62, 0.3)
    }
  }

  // Fin rays.
  for (const [x, y] of A.FIN_RAYS) along(`M ${A.FIN_ROOT.x} ${A.FIN_ROOT.y} L ${x} ${y}`, 1.8, 0.42, 0.55, 0.4)

  // Waves: a curling crest (spiral) with a trailing back that slopes away, and a little foam spray.
  for (const w of A.WAVES) {
    let d = ''
    for (let t = 0; t <= Math.PI * 2.2; t += 0.08) {
      const r = w.r * (1 - t / (Math.PI * 3))
      const x = w.x + Math.cos(-t * w.dir) * r * w.dir
      const y = w.y + Math.sin(-t * w.dir) * r
      d += `${d ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)} `
    }
    const ex = w.x + w.r * w.dir
    const back = `M ${ex} ${w.y} C ${ex + w.r * 0.4 * w.dir} ${w.y + w.r * 0.9}, ${ex + w.r * 1.6 * w.dir} ${w.y + w.r * 1.2}, ${ex + w.r * 2.6 * w.dir} ${w.y + w.r * 1.1}`
    along(d, 1.4, 0.5, 0.7, 0.25, inFigure)
    along(back, 1.6, 0.5, 0.6, 0.3, inFigure)
    for (let i = 0; i < w.r * 6; i++) {
      const ang = rand() * Math.PI * 2
      const rr = w.r * (0.3 + rand() * 0.8)
      const x = w.x + Math.cos(ang) * rr
      const y = w.y + w.r * 0.4 + Math.abs(Math.sin(ang)) * rr * 0.8
      if (inFigure(x, y)) continue
      dots.push([x, y, 0.4 + rand() * 0.25, 0.2 + rand() * 0.35])
    }
  }

  svg.remove()
  cache = dots
  return dots
}

export default function CapricornArt({ className = '' }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const shown = useInView(wrapRef, { once: true, margin: '-40px' })
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    const draw = () => {
      const { width, height } = wrap.getBoundingClientRect()
      if (!width || !height) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      const ctx = canvas.getContext('2d')!
      const k = (width * dpr) / A.W
      ctx.setTransform(k, 0, 0, k, 0, 0)
      ctx.clearRect(0, 0, A.W, A.H)
      // dots never shrink below ~0.6 device pixels, so the shading survives small sizes
      const minR = 0.6 / k
      for (const [x, y, r, a] of buildDots()) {
        ctx.globalAlpha = a
        ctx.fillStyle = '#E2E8FF'
        ctx.beginPath()
        ctx.arc(x, y, Math.max(r, minR), 0, Math.PI * 2)
        ctx.fill()
      }
      setReady(true)
    }
    draw()
    const ro = new ResizeObserver(draw)
    ro.observe(wrap)
    return () => ro.disconnect()
  }, [])

  const on = shown && ready
  return (
    <div ref={wrapRef} className={`aspect-[2/3] ${className}`} aria-hidden>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full transition-[opacity,filter] duration-[1800ms] ease-out"
        style={{ opacity: on ? 1 : 0, filter: on ? 'blur(0)' : 'blur(3px)' }}
      />
      <motion.svg
        viewBox={`0 0 ${A.W} ${A.H}`}
        className="absolute inset-0 h-full w-full overflow-visible"
        initial="hidden"
        animate={on ? 'shown' : 'hidden'}
      >
        <defs>
          <radialGradient id="capricorn-glow">
            <stop offset="0%" stopColor="rgb(var(--c-teal))" stopOpacity="0.6" />
            <stop offset="100%" stopColor="rgb(var(--c-teal))" stopOpacity="0" />
          </radialGradient>
        </defs>

        {A.DIAMONDS.map((d, i) => (
          <path key={i} d={`M ${d.x} ${d.y - 2.4} L ${d.x + 1.6} ${d.y} L ${d.x} ${d.y + 2.4} L ${d.x - 1.6} ${d.y} Z`} fill="#E2E8FF" opacity={0.6} />
        ))}
        {A.SPARKLES.map((s, i) => (
          <motion.path
            key={i}
            d={A.sparklePath(s.x, s.y, s.size)}
            fill="#F4F6FF"
            className="birthstar-twinkle"
            style={{ animationDelay: `${i * 0.9}s`, animationDuration: `${4 + (i % 3)}s` }}
            variants={{ hidden: { opacity: 0 }, shown: { opacity: 0.85 } }}
            transition={{ duration: 1, delay: 0.6 + i * 0.12 }}
          />
        ))}

        {A.LINES.map(([a, b], i) => {
          const p = A.starById[a]
          const q = A.starById[b]
          return (
            <motion.line
              key={`${a}-${b}`}
              x1={p.x}
              y1={p.y}
              x2={q.x}
              y2={q.y}
              stroke="rgb(var(--c-teal))"
              strokeWidth={1.1}
              strokeLinecap="round"
              strokeOpacity={0.8}
              variants={{ hidden: { pathLength: 0, opacity: 0 }, shown: { pathLength: 1, opacity: 1 } }}
              transition={{ duration: 0.7, ease: EASE, delay: 1.4 + i * 0.22 }}
            />
          )
        })}

        {A.STAR_POS.map((s, i) => (
          <motion.g
            key={s.id}
            variants={{ hidden: { opacity: 0, scale: 0.3 }, shown: { opacity: 1, scale: 1 } }}
            transition={{ duration: 0.6, ease: EASE, delay: 1.2 + i * 0.2 }}
            style={{ transformOrigin: `${s.x}px ${s.y}px`, transformBox: 'view-box' }}
          >
            <circle cx={s.x} cy={s.y} r={s.size * 2.2} fill="url(#capricorn-glow)" className="birthstar-twinkle" style={{ animationDelay: `${i * 0.7}s`, animationDuration: `${3.4 + (i % 4) * 0.6}s` }} />
            <path d={A.sparklePath(s.x, s.y, s.size * 1.5)} fill="#F4F6FF" />
            <circle cx={s.x} cy={s.y} r={s.size * 0.28} fill="#FFFFFF" />
          </motion.g>
        ))}
      </motion.svg>
    </div>
  )
}
