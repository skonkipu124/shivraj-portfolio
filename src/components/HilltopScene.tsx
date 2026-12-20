import { useEffect, useRef } from 'react'
import { leafPath, type Shape } from '../lib/leaves'

/**
 * Light-mode footer: an ink-wash hilltop. Misty ridges fade back over a valley village with a
 * winding river and chimney smoke; on the right a samurai stands on a dark hill under a leaning
 * pine, looking out over the village. Birds cross the sky and leaves drift down from the pine.
 *
 * Interaction: moving the pointer (or a finger) through the air blows the falling leaves around and
 * startles nearby birds; the grass bends away from it. Clicking or tapping the pine shakes it and
 * sends a flurry of leaves down; a click anywhere else in the scene sends out a gust.
 *
 * One <canvas>. Static layers (sky, ridges, village, hill, tree) are painted once per resize into
 * offscreen canvases; only smoke, mist, birds, leaves, grass and the tree's sway animate. It runs
 * only while the footer is on screen and the tab is visible, and stays still for reduced motion.
 */

type Leaf = {
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  vr: number
  flip: number
  vflip: number
  size: number
  shape: Shape
  color: string
  sway: number
  /** seconds since landing; -1 while airborne */
  rest: number
}
type Bird = { x: number; y: number; vx: number; vy: number; s: number; phase: number; flap: number; fear: number; wait: number }
type Blade = { x: number; y: number; h: number; lean: number; phase: number; bend: number }
type Pad = { x: number; y: number; w: number; h: number }

const INK = '29, 35, 38'
/** the pine is drawn a little smaller than the rest of the scene so its crown clears the top */
const TREE = 0.84
const LEAF_COLORS = [INK, INK, '58, 72, 64', '186, 136, 70', '188, 82, 52', '172, 64, 46']

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)]
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(lerp(v, b[i], t))).join(', ')

/** Deterministic pseudo-random so the landscape doesn't reshuffle on every resize. */
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

/** Samurai silhouette facing left (three-quarter back view), feet at (0,0), 100 units tall. */
function samuraiPath(ctx: CanvasRenderingContext2D, sleeve: number) {
  ctx.beginPath()
  const pts: [number, number][] = [
    // nape, back shoulder, hanging back sleeve
    [1.5, -84], [7, -82.2], [11, -79.6], [12.6, -74], [13.6 + sleeve * 0.4, -66], [15.2 + sleeve, -57.5],
    [12, -55.6], [9.6, -57.2],
    // obi, then the hakama flaring to the hem, with the split between the legs
    [8.6, -54], [9.6, -44], [11.6, -28], [13.6, -10], [14.6, 0], [8, 0.5], [3, 0], [1, -13], [-1, 0],
    [-6, 0.5], [-12.6, 0], [-18, 0.9], [-17.6, -1.6], [-13, -3], [-12, -20], [-10, -40], [-8.2, -54],
    // front arm, hand resting on the hilt
    [-9.2, -55], [-13.6, -58], [-14.2, -61], [-11.6, -63.4], [-10.6, -70], [-9.6, -77.4], [-6, -81.2], [-3, -83.6],
  ]
  ctx.moveTo(pts[0][0], pts[0][1])
  for (const [x, y] of pts.slice(1)) ctx.lineTo(x, y)
  ctx.closePath()
  // head, topknot
  ctx.moveTo(5.4, -90.5)
  ctx.ellipse(0, -90.5, 5.4, 6.2, 0, 0, Math.PI * 2)
  ctx.moveTo(4.4, -98)
  ctx.ellipse(2, -98, 2.3, 2.9, 0.3, 0, Math.PI * 2)
}

export default function HilltopScene({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const bg = document.createElement('canvas')
    const treeC = document.createElement('canvas')
    const hillC = document.createElement('canvas')
    let w = 0
    let h = 0
    let k = 1
    let dpr = 1
    let hx = 0 // hill summit
    let ground: Float32Array = new Float32Array(0) // ground height per px column
    let blades: Blade[] = []
    let leaves: Leaf[] = []
    let birds: Bird[] = []
    let chimneys: [number, number, number][] = []
    let pads: Pad[] = []
    // tree: base point and the bounding box of its offscreen image (relative to base)
    let tx = 0
    let ty = 0
    const tb = { x0: 0, y0: 0, x1: 0, y1: 0 }
    let sx = 0 // samurai feet
    let sy = 0
    // tree sway: shear angle + spring velocity
    let shake = 0
    let shakeV = 0

    const groundAt = (x: number) => ground[Math.max(0, Math.min(ground.length - 1, Math.round(x)))] ?? h

    // ---------- layout & static layers ----------
    const layout = () => {
      const wide = w >= 1024
      k = h / 460
      hx = wide ? Math.min(w * 0.8, w - 240 * k) : w * (w < 640 ? 0.7 : 0.74)
      const L = (wide ? 360 : 300) * k
      const R = 380 * k
      const r = rng(7)
      const ph = [r() * 6, r() * 6, r() * 6]
      ground = new Float32Array(Math.ceil(w) + 2)
      for (let x = 0; x < ground.length; x++) {
        const t = x < hx ? (hx - x) / L : (x - hx) / R
        const f = x < hx ? Math.pow(Math.max(0, 1 - t * t), 1.5) : 1 - 0.45 * smooth(t)
        const rough = Math.sin(x * 0.045 + ph[0]) * 2.2 + Math.sin(x * 0.11 + ph[1]) * 1.2
        // rocks and humps along the base strip
        const humps = Math.max(0, Math.sin(x * 0.021 + ph[2])) * 7 + Math.max(0, Math.sin(x * 0.067 + ph[1])) * 4
        ground[x] = h - Math.max(14 * k + humps * k, 150 * k * f) - rough * k
      }
      sx = hx - 26 * k
      sy = groundAt(sx) + 2 * k
      tx = hx + 38 * k
      ty = groundAt(tx) + 6 * k
    }

    const paintBackground = () => {
      bg.width = canvas.width
      bg.height = canvas.height
      const b = bg.getContext('2d')!
      b.setTransform(dpr, 0, 0, dpr, 0, 0)
      const r = rng(11)
      const far = [224, 231, 234]
      const near = [148, 166, 172]
      const mist = 'rgba(250, 251, 252,'
      const layers = 5
      for (let i = 0; i < layers; i++) {
        const d = i / (layers - 1)
        const base = h * (0.42 + i * 0.085)
        const amp = (58 - i * 7) * k
        const p = [r() * 6, r() * 6, r() * 6]
        const fq = (0.004 + r() * 0.002) / k
        b.fillStyle = `rgb(${mix(far, near, d)})`
        b.beginPath()
        b.moveTo(0, h)
        for (let x = 0; x <= w + 4; x += 4) {
          const n =
            Math.sin(x * fq + p[0]) * 0.55 +
            Math.sin(x * fq * 2.3 + p[1]) * 0.3 +
            Math.sin(x * fq * 5.1 + p[2]) * 0.15
          b.lineTo(x, base - (n * 0.5 + 0.5) * amp)
        }
        b.lineTo(w, h)
        b.closePath()
        b.fill()
        // mist pooling at the foot of each ridge
        const g = b.createLinearGradient(0, base - amp * 0.2, 0, base + 46 * k)
        g.addColorStop(0, `${mist} 0)`)
        g.addColorStop(1, `${mist} ${0.75 - d * 0.25})`)
        b.fillStyle = g
        b.fillRect(0, base - amp * 0.2, w, h - base + amp * 0.2)
      }

      // valley floor, a little lighter than the nearest ridge
      const floorY = h * 0.8
      const fg = b.createLinearGradient(0, floorY - 10 * k, 0, h)
      fg.addColorStop(0, 'rgba(206, 215, 218, 0)')
      fg.addColorStop(0.25, 'rgba(206, 215, 218, 0.9)')
      fg.addColorStop(1, 'rgb(182, 194, 197)')
      b.fillStyle = fg
      b.fillRect(0, floorY - 10 * k, w, h - floorY + 10 * k)

      // river winding from the hills toward the viewer
      const xa = hx - 320 * k
      const xb = Math.max(20 * k, hx - 560 * k)
      const ya = h * 0.62
      const yb = h
      const path: [number, number, number][] = []
      for (let s = 0; s <= 1.0001; s += 0.02) {
        const x = lerp(xa, xb, s) + Math.sin(s * Math.PI * 3 + 0.6) * 70 * k * (0.3 + s)
        const y = lerp(ya, yb, Math.pow(s, 1.25))
        path.push([x, y, lerp(1.5, 24, s * s) * k])
      }
      const rg = b.createLinearGradient(0, ya, 0, ya + h * 0.18)
      rg.addColorStop(0, 'rgba(240, 245, 247, 0)')
      rg.addColorStop(1, 'rgba(240, 245, 247, 0.95)')
      b.fillStyle = rg
      b.beginPath()
      path.forEach(([x, y, hw], i) => (i ? b.lineTo(x - hw, y) : b.moveTo(x - hw, y)))
      for (let i = path.length - 1; i >= 0; i--) b.lineTo(path[i][0] + path[i][2], path[i][1])
      b.closePath()
      b.fill()

      // village: huts and trees on the valley floor, between the river and the hill
      const vx0 = Math.max(6 * k, hx - 600 * k)
      const vx1 = hx - 150 * k
      type Item = { x: number; y: number; s: number; tree: boolean }
      const items: Item[] = []
      const huts = Math.round(Math.max(14, (vx1 - vx0) / (9 * k)))
      for (let i = 0; i < huts * 1.6; i++) {
        // clustered around a few centres
        const cx = lerp(vx0, vx1, (Math.floor(r() * 4) + 0.5) / 4)
        const x = cx + (r() + r() - 1) * (vx1 - vx0) * 0.22
        const y = h - lerp(30, 92, Math.pow(r(), 1.3)) * k
        if (y > groundAt(x) - 4 * k) continue
        items.push({ x, y, s: lerp(6, 11, (y - (h - 92 * k)) / (62 * k)) * k, tree: r() < 0.28 })
      }
      items.sort((a, c) => a.y - c.y)
      chimneys = []
      for (const it of items) {
        const fade = (h - it.y) / (92 * k) // farther = more mist
        if (it.tree) {
          b.fillStyle = `rgb(${mix([112, 128, 124], [178, 190, 192], fade * 0.8)})`
          for (let j = 0; j < 3; j++) {
            b.beginPath()
            b.ellipse(it.x + (j - 1) * it.s * 0.5, it.y - it.s * (0.8 + (j % 2) * 0.4), it.s * 0.6, it.s * 0.8, 0, 0, Math.PI * 2)
            b.fill()
          }
          continue
        }
        const s = it.s
        b.fillStyle = `rgb(${mix([214, 210, 200], [226, 230, 230], fade)})`
        b.fillRect(it.x - s, it.y - s * 0.62, s * 2, s * 0.62)
        b.fillStyle = `rgb(${mix([92, 86, 80], [160, 166, 168], fade * 0.85)})`
        b.beginPath()
        b.moveTo(it.x - s * 1.22, it.y - s * 0.55)
        b.lineTo(it.x + s * 1.22, it.y - s * 0.55)
        b.lineTo(it.x + s * 0.62, it.y - s * 1.35)
        b.lineTo(it.x - s * 0.62, it.y - s * 1.35)
        b.closePath()
        b.fill()
        b.fillStyle = `rgb(${mix([70, 64, 60], [150, 156, 158], fade * 0.85)})`
        b.fillRect(it.x - s * 0.7, it.y - s * 1.4, s * 1.4, s * 0.12)
        if (chimneys.length < 7 && r() < 0.22) chimneys.push([it.x + s * 0.3, it.y - s * 1.35, r() * 6])
      }
    }

    /** `k` here is the scene scale times TREE */
    const paintTree = (k: number) => {
      const r = rng(23)
      // trunk control points relative to the base (k units), leaning left over the valley
      const trunk: [number, number][] = [[0, 0], [10, -60], [2, -130], [-22, -200], [-52, -258], [-70, -300]]
      pads = [
        { x: -78, y: -312, w: 118, h: 34 },
        { x: -150, y: -268, w: 104, h: 28 },
        { x: -12, y: -262, w: 92, h: 26 },
        { x: -196, y: -222, w: 84, h: 24 },
        { x: -96, y: -226, w: 74, h: 22 },
        { x: 30, y: -206, w: 78, h: 22 },
        { x: -40, y: -168, w: 64, h: 20 },
        { x: 46, y: -142, w: 56, h: 18 },
      ]
      tb.x0 = -270 * k
      tb.x1 = 120 * k
      tb.y0 = -360 * k
      tb.y1 = 16 * k
      treeC.width = Math.ceil((tb.x1 - tb.x0) * dpr)
      treeC.height = Math.ceil((tb.y1 - tb.y0) * dpr)
      const c = treeC.getContext('2d')!
      c.setTransform(dpr, 0, 0, dpr, -tb.x0 * dpr, -tb.y0 * dpr)
      c.fillStyle = c.strokeStyle = `rgb(${INK})`
      c.lineCap = 'round'
      c.lineJoin = 'round'
      // trunk: tapered, drawn as a sequence of round-capped segments
      const pts: [number, number][] = []
      for (let i = 0; i < trunk.length - 1; i++) {
        const [x0, y0] = trunk[i]
        const [x1, y1] = trunk[i + 1]
        for (let s = 0; s < 1; s += 0.1) pts.push([lerp(x0, x1, s) + Math.sin((i + s) * 2.1) * 3, lerp(y0, y1, s)])
      }
      pts.push(trunk[trunk.length - 1])
      for (let i = 0; i < pts.length - 1; i++) {
        c.lineWidth = lerp(15, 3, i / pts.length) * k
        c.beginPath()
        c.moveTo(pts[i][0] * k, pts[i][1] * k)
        c.lineTo(pts[i + 1][0] * k, pts[i + 1][1] * k)
        c.stroke()
      }
      // flared roots
      for (const dx of [-14, -6, 9, 16]) {
        c.lineWidth = 3 * k
        c.beginPath()
        c.moveTo(0, -12 * k)
        c.quadraticCurveTo(dx * 0.5 * k, -2 * k, dx * k, 6 * k)
        c.stroke()
      }
      // branches from the nearest trunk point to each pad, then the pads themselves
      for (const p of pads) {
        let best = pts[0]
        for (const q of pts) if (q[1] > p.y + 10 && Math.hypot(q[0] - p.x, q[1] - p.y) < Math.hypot(best[0] - p.x, best[1] - p.y)) best = q
        c.lineWidth = 5 * k
        c.beginPath()
        c.moveTo(best[0] * k, best[1] * k)
        const mx = (best[0] + p.x) / 2
        c.quadraticCurveTo(mx * k, (Math.max(best[1], p.y) + 8) * k, p.x * k, (p.y + p.h * 0.25) * k)
        c.stroke()
      }
      for (const p of pads) {
        const px = p.x * k
        const py = p.y * k
        const pw = (p.w / 2) * k
        const ph = (p.h / 2) * k
        // dome: nearly flat underside, bumpy rounded top
        const bumps = Math.max(3, Math.round(p.w / 22))
        c.beginPath()
        c.moveTo(px - pw, py + ph * 0.45)
        c.quadraticCurveTo(px, py + ph * 0.25, px + pw, py + ph * 0.45)
        for (let j = bumps; j >= 0; j--) {
          const u = j / bumps
          const bx = px - pw + 2 * pw * u
          const top = py + ph * 0.45 - Math.sin(u * Math.PI) * ph * (1.4 + (r() - 0.5) * 0.4)
          c.quadraticCurveTo(bx + pw / bumps, top - ph * 0.25, bx, top)
        }
        c.closePath()
        c.fill()
        // needle tufts give the cloud-like pine pads a ragged edge
        c.lineWidth = Math.max(0.8, 1.1 * k)
        const tufts = Math.round(p.w * 1.1)
        for (let i = 0; i < tufts; i++) {
          const a = r() * Math.PI * 2
          const rr = Math.sqrt(r())
          const x = px + Math.cos(a) * pw * rr
          const y = py + Math.sin(a) * ph * rr * (Math.sin(a) < 0 ? 0.95 : 0.35)
          const len = (4 + r() * 6) * k
          const dir = Math.atan2(y - py - ph * 0.6, (x - px) * 0.6) // fan upward and outward
          c.beginPath()
          for (let n = -2; n <= 2; n++) {
            const da = dir + n * 0.28
            c.moveTo(x, y)
            c.lineTo(x + Math.cos(da) * len, y + Math.sin(da) * len)
          }
          c.stroke()
        }
      }
    }

    const paintHill = () => {
      hillC.width = canvas.width
      hillC.height = canvas.height
      const c = hillC.getContext('2d')!
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
      c.fillStyle = `rgb(${INK})`
      c.beginPath()
      c.moveTo(0, h)
      for (let x = 0; x < ground.length; x += 2) c.lineTo(x, ground[x])
      c.lineTo(w, h)
      c.closePath()
      c.fill()
    }

    const seed = () => {
      const r = rng(5)
      blades = []
      for (let x = -4; x < w + 4; x += (2.2 + r() * 3) * Math.max(0.8, k)) {
        const gy = groundAt(x)
        const onHill = h - gy > 30 * k
        if (!onHill && r() < 0.35) continue
        const tall = onHill && Math.abs(x - hx) < 160 * k
        blades.push({ x, y: gy + 1.5 * k, h: (tall ? 8 + r() * 14 : 4 + r() * 9) * k, lean: (r() - 0.5) * 6 * k, phase: r() * 6.3, bend: 0 })
      }
      leaves = []
      const n = w < 640 ? 3 : 5
      birds = Array.from({ length: n }, (_, i) => newBird(i < 3 ? rand(0, w) : undefined))
    }

    const newBird = (x?: number): Bird => {
      const dir = Math.random() < 0.7 ? -1 : 1
      return {
        x: x ?? (dir < 0 ? w + 30 : -30),
        y: rand(0.16, 0.5) * h,
        vx: dir * rand(26, 44) * k,
        vy: 0,
        s: rand(8, 14) * k,
        phase: rand(0, 6.3),
        flap: rand(5, 7),
        fear: 0,
        wait: x === undefined ? rand(1, 9) : 0,
      }
    }

    // ---------- live drawing ----------
    const sway = (t: number) => (Math.sin(t * 0.7) * 0.006 + Math.sin(t * 1.7 + 1) * 0.003) + shake

    const padWorld = (p: Pad, t: number): [number, number] => {
      const y = p.y * k * TREE
      return [tx + p.x * k * TREE - y * sway(t), ty + y]
    }

    const drawBird = (b: Bird, t: number) => {
      const s = b.s
      // glide now and then; flap faster when startled
      const flapping = b.fear > 0.05 || Math.sin(t * 0.5 + b.phase * 3) > -0.3
      const wing = flapping ? Math.sin(t * b.flap * (1 + b.fear * 1.4) + b.phase) : 0.25
      const tip = -wing * s * 0.75
      const dir = Math.sign(b.vx) || 1
      ctx.save()
      ctx.translate(b.x, b.y)
      ctx.scale(dir, 1)
      ctx.fillStyle = `rgba(${INK}, 0.85)`
      ctx.beginPath()
      ctx.moveTo(-s, tip)
      ctx.quadraticCurveTo(-s * 0.45, -s * 0.25 + tip * 0.3, 0, 0)
      ctx.quadraticCurveTo(s * 0.45, -s * 0.25 + tip * 0.3, s, tip)
      ctx.quadraticCurveTo(s * 0.45, s * 0.05 + tip * 0.3, 0, s * 0.22)
      ctx.quadraticCurveTo(-s * 0.45, s * 0.05 + tip * 0.3, -s, tip)
      ctx.fill()
      // body and head pointing the way it flies
      ctx.beginPath()
      ctx.ellipse(s * 0.12, s * 0.08, s * 0.32, s * 0.11, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    const drawLeaf = (l: Leaf) => {
      const resting = l.rest >= 0
      const squash = resting ? 0.5 : 0.25 + 0.75 * Math.abs(Math.cos(l.flip))
      const a = resting ? Math.max(0, 1 - Math.max(0, l.rest - 5) / 2) : 1
      if (a <= 0) return
      ctx.save()
      ctx.translate(l.x, l.y)
      ctx.scale(1, squash)
      ctx.rotate(l.rot)
      ctx.fillStyle = `rgba(${l.color}, ${0.88 * a})`
      leafPath(ctx, l.shape, l.size)
      ctx.fill()
      ctx.restore()
    }

    const draw = (t: number, still = false) => {
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(bg, 0, 0, w, h)

      // chimney smoke drifting toward the left
      for (const [cx, cy, p] of chimneys) {
        for (let i = 1; i < 12; i++) {
          const rise = i * 4.2 * k
          const x = cx - i * i * 0.22 * k + (still ? 0 : Math.sin(t * 0.9 + p + i * 0.55) * i * 0.5 * k)
          ctx.fillStyle = `rgba(150, 160, 164, ${0.22 * (1 - i / 12)})`
          ctx.beginPath()
          ctx.arc(x, cy - rise, (1.4 + i * 0.55) * k, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // slow drifting mist banks over the valley
      for (let i = 0; i < 3; i++) {
        const span = w + 600 * k
        const x = (((still ? i * 300 : t * (6 + i * 3)) * k + i * span * 0.37) % span) - 300 * k
        const y = h * (0.64 + i * 0.07)
        const g = ctx.createRadialGradient(x, y, 0, x, y, 260 * k)
        g.addColorStop(0, 'rgba(252, 253, 253, 0.5)')
        g.addColorStop(1, 'rgba(252, 253, 253, 0)')
        ctx.fillStyle = g
        ctx.save()
        ctx.translate(x, y)
        ctx.scale(1, 0.22)
        ctx.translate(-x, -y)
        ctx.fillRect(x - 260 * k, y - 260 * k, 520 * k, 520 * k)
        ctx.restore()
      }

      for (const b of birds) if (b.wait <= 0) drawBird(b, t)

      // pine, sheared about its base for the sway
      const sh = still ? 0 : sway(t)
      ctx.save()
      ctx.translate(tx, ty)
      ctx.transform(1, 0, -sh, 1, 0, 0)
      ctx.drawImage(treeC, tb.x0, tb.y0, tb.x1 - tb.x0, tb.y1 - tb.y0)
      ctx.restore()

      ctx.drawImage(hillC, 0, 0, w, h)

      // samurai, robe sleeve stirring in the wind
      const sc = 1.38 * k
      ctx.save()
      ctx.translate(sx, sy)
      ctx.scale(sc, sc)
      ctx.fillStyle = `rgb(${INK})`
      samuraiPath(ctx, still ? 0 : Math.sin(t * 1.6) * 0.9 + Math.sin(t * 3.1) * 0.4)
      ctx.fill()
      // katana: hilt forward and up, scabbard trailing back and down
      ctx.strokeStyle = `rgb(${INK})`
      ctx.lineCap = 'round'
      ctx.lineWidth = 2.6
      ctx.beginPath()
      ctx.moveTo(-17, -63.5)
      ctx.lineTo(-7, -58)
      ctx.stroke()
      ctx.lineWidth = 2.1
      ctx.beginPath()
      ctx.moveTo(-7, -58)
      ctx.lineTo(26, -41)
      ctx.stroke()
      ctx.beginPath()
      ctx.ellipse(-7.5, -58.3, 1.2, 3, 0.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()

      // grass
      ctx.fillStyle = `rgb(${INK})`
      ctx.beginPath()
      for (const b of blades) {
        const wind = still ? 0 : Math.sin(t * 1.4 + b.phase + b.x * 0.01) * 1.6 * k
        const tipX = b.x + b.lean + wind + b.bend
        const tipY = b.y - b.h + Math.abs(b.bend) * 0.25
        const bw = 1.3 * Math.max(0.8, k)
        ctx.moveTo(b.x - bw, b.y)
        ctx.quadraticCurveTo(b.x - bw * 0.4, b.y - b.h * 0.5, tipX, tipY)
        ctx.quadraticCurveTo(b.x + bw * 0.4, b.y - b.h * 0.5, b.x + bw, b.y)
      }
      ctx.fill()

      for (const l of leaves) drawLeaf(l)
    }

    const resize = () => {
      const nw = canvas.clientWidth
      const nh = canvas.clientHeight
      if (!nw || !nh || (nw === w && nh === h)) return
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = nw
      h = nh
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      layout()
      paintBackground()
      paintTree(k * TREE)
      paintHill()
      seed()
      draw(performance.now() / 1000, reduce)
    }

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()
    if (reduce) return () => ro.disconnect()

    // ---------- leaves ----------
    const dropLeaf = (t: number, burst = false) => {
      if (leaves.length > 90) leaves.shift()
      const p = pick(pads)
      const [x, y] = padWorld(p, t)
      const shape: Shape = Math.random() < 0.3 ? 'maple' : Math.random() < 0.6 ? 'oval' : 'birch'
      leaves.push({
        x: x + rand(-0.45, 0.45) * p.w * k,
        y: y + rand(-0.2, 0.4) * p.h * k,
        vx: burst ? rand(-60, 40) * k : rand(-12, 4) * k,
        vy: burst ? rand(-40, 10) * k : rand(0, 10) * k,
        rot: rand(0, 6.3),
        vr: rand(-2, 2),
        flip: rand(0, 6.3),
        vflip: rand(2.5, 6) * (Math.random() < 0.5 ? -1 : 1),
        size: (shape === 'maple' ? rand(5, 7) : rand(4, 6)) * Math.max(0.85, k),
        shape,
        color: pick(LEAF_COLORS),
        sway: rand(0, 6.3),
        rest: -1,
      })
    }

    // ---------- pointer ----------
    let px = -1e4
    let py = -1e4
    let pvx = 0
    let pvy = 0
    let pt = 0
    let moved = false

    const toLocal = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      return [e.clientX - r.left, e.clientY - r.top] as const
    }
    const onMove = (e: PointerEvent) => {
      const [x, y] = toLocal(e)
      const now = e.timeStamp || performance.now()
      const dt = (now - pt) / 1000
      if (pt && dt > 0 && dt < 0.2 && px > -1e3) {
        pvx = pvx * 0.4 + ((x - px) / dt) * 0.6
        pvy = pvy * 0.4 + ((y - py) / dt) * 0.6
      } else {
        pvx = 0
        pvy = 0
      }
      px = x
      py = y
      pt = now
      moved = true
    }
    const onLeave = () => {
      px = -1e4
      py = -1e4
      pvx = 0
      pvy = 0
    }
    const onDown = (e: PointerEvent) => {
      const [x, y] = toLocal(e)
      if (x < 0 || x > w || y < 0 || y > h) return
      const t = performance.now() / 1000
      const inTree = x > tx + tb.x0 && x < tx + tb.x1 && y > ty + tb.y0 && y < ty - 126 * k
      if (inTree) {
        shakeV += (x < tx - 70 * k ? -1 : 1) * rand(0.18, 0.26)
        const n = Math.round(rand(9, 15))
        for (let i = 0; i < n; i++) dropLeaf(t, true)
      }
      // gust: push leaves and spook birds around the click
      for (const l of leaves) {
        const dx = l.x - x
        const dy = l.y - y
        const d = Math.hypot(dx, dy)
        if (d > 160 * k) continue
        const f = 1 - d / (160 * k)
        l.vx += (dx / (d || 1)) * 260 * f * k
        l.vy += (dy / (d || 1)) * 200 * f * k - 120 * f * k
        l.vflip = rand(5, 10) * Math.sign(dx || 1)
        if (l.rest >= 0) l.rest = -1
      }
      for (const b of birds) if (Math.hypot(b.x - x, b.y - y) < 220 * k) b.fear = 1
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    document.addEventListener('pointerleave', onLeave)

    let nextLeaf = 0
    const step = (dt: number, t: number) => {
      const speed = Math.hypot(pvx, pvy)
      const near = py > -60 && py < h + 20
      const active = moved && near
      moved = false
      const R = 80 * Math.max(0.8, k)

      // tree spring
      shakeV += (-shake * 30 - shakeV * 3.2) * dt
      shake += shakeV * dt

      nextLeaf -= dt
      if (nextLeaf <= 0) {
        dropLeaf(t)
        nextLeaf = rand(0.5, 1.6)
      }
      // sweeping the pointer through the canopy shakes loose a few more
      if (active && speed > 500 && px > tx + tb.x0 && px < tx + tb.x1 && py > ty + tb.y0 && py < ty - 126 * k) {
        shakeV += (pvx / 4000) * dt * 30
        if (Math.random() < 0.25) dropLeaf(t, true)
      }

      const gust = Math.sin(t * 0.37) * 10 * k - 8 * k // prevailing breeze toward the village
      for (const l of leaves) {
        if (l.rest >= 0) {
          l.rest += dt
          // a hard sweep along the ground lifts resting leaves again
          if (active && speed > 300 && Math.hypot(l.x - px, l.y - py) < R * 0.7) {
            l.rest = -1
            l.vy = -rand(80, 160) * k
            l.vx = pvx * 0.4
          } else continue
        }
        if (active) {
          const dx = l.x - px
          const dy = l.y - py
          const d = Math.hypot(dx, dy)
          if (d < R) {
            const f = 1 - d / R
            // drag along with the pointer, plus a gentle push away so leaves swirl around it
            l.vx += (pvx * 0.5 * Math.min(1, speed / 600) + (dx / (d || 1)) * 90) * f
            l.vy += (pvy * 0.4 * Math.min(1, speed / 600) + (dy / (d || 1)) * 60) * f
            l.vr += rand(-2, 2) * f
          }
        }
        l.vy = Math.min(l.vy + 120 * k * dt, 46 * k)
        l.vx += (Math.sin(t * 2.6 + l.sway) * 40 * k + gust * 0.6 - l.vx * 1.4) * dt
        l.vy -= l.vy * 0.6 * dt
        l.x += l.vx * dt
        l.y += l.vy * dt
        l.rot += l.vr * dt
        l.vr *= 1 - Math.min(1, 0.7 * dt)
        l.flip += l.vflip * dt
        const gy = groundAt(l.x) - 1
        if (l.y >= gy) {
          l.y = gy
          l.vx = 0
          l.vy = 0
          l.rest = 0
          l.flip = 0
        }
      }
      leaves = leaves.filter((l) => l.x > -20 && l.x < w + 20 && l.y > -60 && (l.rest < 7 || l.rest < 0))

      for (const b of birds) {
        if (b.wait > 0) {
          b.wait -= dt
          continue
        }
        if (active && Math.hypot(b.x - px, b.y - py) < 110 * k) b.fear = 1
        if (b.fear > 0.05) {
          // climb away from the pointer and speed up
          b.vy -= 50 * k * b.fear * dt
          b.x += b.vx * b.fear * 1.6 * dt
        }
        b.fear *= 1 - Math.min(1, 0.7 * dt)
        b.vy *= 1 - Math.min(1, 0.6 * dt)
        b.x += b.vx * dt
        b.y += (b.vy + Math.sin(t * 0.8 + b.phase) * 4 * k) * dt
        if (b.x < -40 || b.x > w + 40 || b.y < -30) Object.assign(b, newBird())
      }

      for (const b of blades) {
        let target = 0
        if (near && Math.abs(py - b.y) < 50 * k) {
          const dx = b.x - px
          if (Math.abs(dx) < 50 * k) target = Math.sign(dx || 1) * (1 - Math.abs(dx) / (50 * k)) * 12 * k
        }
        b.bend += (target - b.bend) * Math.min(1, dt * (target ? 14 : 5))
      }
    }

    let raf = 0
    let last = 0
    let lastDraw = 0
    let visible = false
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (now - lastDraw < 30) return
      const dt = Math.min(0.05, (now - (last || now)) / 1000)
      last = now
      lastDraw = now
      step(dt, now / 1000)
      draw(now / 1000)
    }
    const start = () => {
      cancelAnimationFrame(raf)
      if (!visible || document.hidden) return
      last = 0
      raf = requestAnimationFrame(loop)
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      start()
    })
    io.observe(canvas)
    document.addEventListener('visibilitychange', start)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', start)
    }
  }, [])

  return <canvas ref={canvasRef} className={`pointer-events-none block w-full ${className}`} aria-hidden />
}
