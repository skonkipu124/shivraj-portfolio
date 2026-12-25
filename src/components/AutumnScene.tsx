import { useEffect, useRef } from 'react'
import { DAY, plantGarden, type Garden } from '../lib/garden'
import { leafPath, type Shape } from '../lib/leaves'

/**
 * Light-mode footer: an autumn meadow in a flat, storybook style. Rolling green hills with a winding path and a
 * few bushes, a round tree on the left and a big leaning maple on the right. There is no sky, only faint clouds
 * that drift with the breeze, and leaves that blow across from right to left whenever it picks up. A few flowers bloom
 * out of the grass in front (see lib/garden).
 *
 * A mouse pointer is part of the scene, no clicking needed (phones and tablets just watch the breeze):
 * - leaves in the air flow around it like water around a stone, so it blocks their way and they slide off to
 *   either side of it;
 * - leaves on the trees shy away from it, but they are attached, so they only lean out of its way, tremble and
 *   spring back once it moves on. The bushes and the small trees on the far hills do the same, but the further back
 *   they stand the less they move;
 * - the grass and the flowers bend away from it.
 *
 * One canvas. Hills, path, bushes, trunks and crowns are painted once per resize into offscreen layers; only the
 * clouds, the leaves on the trees, the flying leaves and the grass animate. It runs only while the footer is on
 * screen and the tab is visible, and shows a still frame for reduced motion.
 */

type Puff = { x: number; y: number; r: number }
/** A leaf on a tree: where it grows, and a springy offset that the wind and the pointer push around. */
type Twig = {
  x: number
  y: number
  rot: number
  size: number
  img: number
  ox: number
  oy: number
  vx: number
  vy: number
  ph: number
}
/** The leaves of a tree or a bush that move, and the ellipse they fill. */
type Crown = {
  cx: number
  cy: number
  rx: number
  ry: number
  twigs: Twig[]
  /** how close it stands, 1 (in front) to 0 (far away): leaves further off react less and over a shorter reach */
  near: number
}
type Tree = Crown & {
  /** foot of the trunk; the crown sways about it */
  bx: number
  by: number
  /** trunk, branches and crown, painted once per resize, and where that layer sits */
  layer: HTMLCanvasElement
  lx: number
  ly: number
  ph: number
}
/** A leaf blowing about, or lying in the grass. */
type Flyer = {
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  vr: number
  flip: number
  vflip: number
  size: number
  img: number
  ph: number
  /** how far down the meadow it settles, 0 (back) to 1 (front) */
  depth: number
  /** seconds on the ground; -1 while in the air */
  rest: number
}
type Blade = { x: number; h: number; w: number; lean: number; ph: number; bend: number }
type Cloud = { img: HTMLCanvasElement; x: number; y: number; w: number; h: number; drift: number }

// flat autumn palette
const HILL_FAR = '#DDEFBE'
const HILL_MID = '#C3E290'
const MEADOW_TOP = '#A2D267'
const MEADOW_LOW = '#86C04A'
const PATH = '#EEF2C6'
const PATH_EDGE = '#D9E7A9'
const TUFT = '#7DB845'
const BLADE_BACK = '#5E9F35'
/** the front band of grass; the strip under the scene (Footer) continues it in the same colour */
const GROUND = '#3B7A24'
const BARK = '#7C4D2C'
const BARK_SHADE = '#5F3920'
/** leaf colours: golden through orange to deep red-orange, then ochre and olive */
const TONES = ['#FAD05A', '#F7B43C', '#F3962A', '#EB7A21', '#DF611D', '#CC4C1A', '#E3B843', '#C4AE3E', '#A3A43B', '#86973A']
/** a foliage palette: the deep colour under the leaves, and leaf tones from the lit side to the shaded side */
type Palette = { shade: string; tones: number[] }
const MAPLE: Palette = { shade: '#B4431B', tones: [0, 1, 2, 3, 4, 5] }
const ROUND: Palette = { shade: '#7A782B', tones: [0, 6, 1, 7, 2, 8, 9] }
const SHAPES: Shape[] = ['maple', 'oval', 'birch']
/** leaf size (css px) the leaf sprites are drawn at; leaves are stamped scaled from these */
const LMAX = 10
/** how close the plants in each row of hills stand (see Crown); the two trees in front are 1 */
const NEAR = 0.75
const MID = 0.5
const FAR = 0.22

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

/** Deterministic pseudo-random, so the landscape doesn't reshuffle on every resize. */
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

function circles(g: CanvasRenderingContext2D, puffs: Puff[], scale = 1, dx = 0, dy = 0) {
  g.beginPath()
  for (const p of puffs) {
    const r = p.r * scale
    g.moveTo(p.x + dx + r, p.y + dy)
    g.arc(p.x + dx, p.y + dy, r, 0, Math.PI * 2)
  }
  g.fill()
}

/** A limb or trunk: a quadratic curve that tapers from w0 to w1. */
function limb(g: CanvasRenderingContext2D, x0: number, y0: number, qx: number, qy: number, x1: number, y1: number, w0: number, w1: number) {
  const n = 18
  const L: number[] = []
  const R: number[] = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const mt = 1 - t
    const x = mt * mt * x0 + 2 * mt * t * qx + t * t * x1
    const y = mt * mt * y0 + 2 * mt * t * qy + t * t * y1
    const dx = 2 * mt * (qx - x0) + 2 * t * (x1 - qx)
    const dy = 2 * mt * (qy - y0) + 2 * t * (y1 - qy)
    const l = Math.hypot(dx, dy) || 1
    const hw = (w0 + (w1 - w0) * t) / 2
    L.push(x - (dy / l) * hw, y + (dx / l) * hw)
    R.push(x + (dy / l) * hw, y - (dx / l) * hw)
  }
  g.beginPath()
  g.moveTo(L[0], L[1])
  for (let i = 2; i < L.length; i += 2) g.lineTo(L[i], L[i + 1])
  for (let i = R.length - 2; i >= 0; i -= 2) g.lineTo(R[i], R[i + 1])
  g.closePath()
  g.fill()
}

/** A round, scalloped crown: a ring of overlapping puffs around the edge of an ellipse, and its middle filled in. */
function crownPuffs(cx: number, cy: number, rx: number, ry: number, r: () => number) {
  const out: Puff[] = []
  const m = Math.min(rx, ry)
  const ring = Math.max(9, Math.round((Math.PI * (rx + ry)) / (0.42 * m)))
  for (let i = 0; i < ring; i++) {
    const a = ((i + (r() - 0.5) * 0.4) / ring) * Math.PI * 2
    const pr = m * (0.27 + r() * 0.1)
    // the underside is a little flatter than the top
    const sy = Math.sin(a) > 0 ? 0.92 : 1
    out.push({ x: cx + Math.cos(a) * (rx - pr * 0.85), y: cy + Math.sin(a) * (ry - pr * 0.85) * sy, r: pr })
  }
  const cols = 4
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < 3; j++) {
      const u = ((i + 0.5) / cols) * 2 - 1
      const v = ((j + 0.5) / 3) * 2 - 1
      out.push({ x: cx + u * rx * 0.6 + (r() - 0.5) * m * 0.2, y: cy + v * ry * 0.5 + (r() - 0.5) * m * 0.2, r: m * (0.42 + r() * 0.1) })
    }
  }
  return out
}

export default function AutumnScene({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const back = document.createElement('canvas')
    let sprites: HTMLCanvasElement[] = []
    let clouds: Cloud[] = []
    let trees: Tree[] = []
    let shrubs: Crown[] = [] // the bushes and the small trees far off; their stems and shade are part of `back`
    let flyers: Flyer[] = []
    let blades: Blade[] = []
    let backBlades: Blade[] = []
    let garden: Garden | null = null
    let w = 0
    let h = 0
    let k = 1 // vertical scale: the scene is designed 460 px tall
    let s = 1 // size of trees and leaves, which also has to fit narrow screens
    let dpr = 1
    let far = new Float32Array(0) // top edge of each hill row, per px column
    let mid = new Float32Array(0)
    let near = new Float32Array(0)
    let bandTop = 0

    const at = (a: Float32Array, x: number) => a[Math.max(0, Math.min(a.length - 1, Math.round(x)))] ?? h

    // ---------- leaf sprites: every colour in every shape, drawn once and stamped ----------
    const makeSprites = () => {
      sprites = []
      const S = Math.ceil(LMAX * 2.2 * dpr)
      for (const tone of TONES) {
        for (const shape of SHAPES) {
          const c = document.createElement('canvas')
          c.width = c.height = S
          const g = c.getContext('2d')!
          g.translate(S / 2, S / 2)
          g.fillStyle = tone
          leafPath(g, shape, LMAX * dpr)
          g.fill()
          g.strokeStyle = 'rgba(110, 45, 15, 0.32)'
          g.lineWidth = 0.7 * dpr
          g.beginPath()
          g.moveTo(0, -LMAX * dpr * 0.72)
          g.lineTo(0, LMAX * dpr * (shape === 'maple' ? 0.5 : 0.74))
          g.stroke()
          sprites.push(c)
        }
      }
    }
    const spriteOf = (tone: number, shape: number) => tone * SHAPES.length + shape

    /** Draw a leaf sprite centred on (x, y); squash < 1 narrows it, for a leaf tumbling edge-on. */
    const stamp = (img: number, x: number, y: number, size: number, rot: number, squash = 1) => {
      const sp = sprites[img]
      const u = size / LMAX
      const c = Math.cos(rot) * u
      const n = Math.sin(rot) * u
      ctx.setTransform(c * squash, n * squash, -n, c, x * dpr, y * dpr)
      ctx.drawImage(sp, -sp.width / 2, -sp.height / 2)
    }

    // ---------- layout ----------
    const layout = () => {
      k = h / 460
      s = Math.min(k, w / 900)
      bandTop = h - 30 * k
      const r = rng(11)
      const p = Array.from({ length: 6 }, () => r() * 6.3)
      const n = Math.ceil(w) + 2
      far = new Float32Array(n)
      mid = new Float32Array(n)
      near = new Float32Array(n)
      const span = Math.max(w, 600)
      for (let x = 0; x < n; x++) {
        const u = x / span
        far[x] = h * 0.56 - Math.sin(u * 7.2 + p[0]) * 15 * k - Math.sin(u * 17 + p[1]) * 5 * k
        mid[x] = h * 0.66 - Math.sin(u * 5.4 + p[2]) * 16 * k - Math.sin(u * 13 + p[3]) * 5 * k
        near[x] = h * 0.76 - Math.sin(u * 4.1 + p[4]) * 11 * k - Math.sin(u * 11 + p[5]) * 4 * k
      }
    }

    // ---------- static layers ----------
    const fillUnder = (g: CanvasRenderingContext2D, line: Float32Array, fill: string | CanvasGradient) => {
      g.fillStyle = fill
      g.beginPath()
      g.moveTo(0, h)
      for (let x = 0; x < line.length; x += 3) g.lineTo(x, line[x])
      g.lineTo(w, line[Math.min(line.length - 1, Math.ceil(w))])
      g.lineTo(w, h)
      g.closePath()
      g.fill()
    }

    /** Leaves scattered over a set of puffs, pointing outward, coloured by how much light they catch from the upper left. */
    const foliage = (
      g: CanvasRenderingContext2D,
      puffs: Puff[],
      cx: number,
      cy: number,
      rx: number,
      ry: number,
      pal: Palette,
      count: number,
      size: number,
      r: () => number,
      from = 0,
    ) => {
      const tones = pal.tones.slice(from)
      for (let i = 0; i < count; i++) {
        const p = puffs[Math.floor(r() * puffs.length)]
        const a = r() * Math.PI * 2
        const d = Math.sqrt(r()) * p.r
        const x = p.x + Math.cos(a) * d
        const y = p.y + Math.sin(a) * d
        const lit = clamp(0.5 - 0.45 * ((x - cx) / rx) - 0.55 * ((y - cy) / ry) + (r() - 0.5) * 0.5, 0, 0.999)
        g.save()
        g.translate(x, y)
        g.rotate(Math.atan2(y - cy, x - cx) + Math.PI / 2 + (r() - 0.5) * 1.6)
        g.fillStyle = TONES[tones[Math.min(tones.length - 1, Math.floor((1 - lit) * tones.length))]]
        leafPath(g, r() < 0.4 ? 'birch' : 'oval', size * (0.75 + r() * 0.5))
        g.fill()
        g.restore()
      }
    }

    /** Gives a bush or a small tree leaves that move, over the ones painted on it. None grow below `ground`. */
    const addShrub = (puffs: Puff[], crown: Omit<Crown, 'twigs'>, ground: number, pal: Palette, count: number, size: number, r: () => number) => {
      const { cx, cy, rx, ry } = crown
      const twigs: (Twig & { lit: number })[] = []
      for (let i = 0; i < count; i++) {
        const p = puffs[Math.floor(r() * puffs.length)]
        const a = r() * Math.PI * 2
        const d = Math.sqrt(r()) * p.r
        const x = p.x + Math.cos(a) * d
        const y = p.y + Math.sin(a) * d
        if (y > ground - size * 0.6) continue
        const lit = clamp(0.5 - 0.45 * ((x - cx) / rx) - 0.55 * ((y - cy) / ry) + (r() - 0.5) * 0.5, 0, 0.999)
        const tone = pal.tones[Math.floor((1 - lit) * pal.tones.length)] ?? pal.tones[pal.tones.length - 1]
        twigs.push({
          x,
          y,
          rot: Math.atan2(y - cy, x - cx) + Math.PI / 2 + (r() - 0.5) * 1.6,
          size: size * (0.8 + r() * 0.5),
          img: spriteOf(tone, r() < 0.6 ? 1 : 2),
          ox: 0,
          oy: 0,
          vx: 0,
          vy: 0,
          ph: r() * 6.3,
          lit,
        })
      }
      twigs.sort((a, b) => a.lit - b.lit)
      shrubs.push({ ...crown, twigs })
    }

    /** A leafy shrub sitting on the ground line. */
    const bush = (g: CanvasRenderingContext2D, x: number, ground: number, bw: number, bh: number, pal: Palette, seed: number, near: number) => {
      const r = rng(seed)
      const puffs: Puff[] = []
      const n = Math.max(3, Math.round(bw / (bh * 0.6)))
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n
        const pr = bh * (0.45 + 0.4 * Math.sin(Math.PI * t)) * (0.85 + r() * 0.3)
        puffs.push({ x: x - bw / 2 + bw * t, y: ground - pr * 0.7, r: pr })
      }
      g.save()
      g.beginPath()
      g.rect(x - bw, ground - bh * 3, bw * 2, bh * 3)
      g.clip()
      g.fillStyle = pal.shade
      circles(g, puffs, 0.9)
      const leaf = 4.6 * Math.max(0.7, s)
      const count = Math.round((bw * bh) / (1.4 * leaf * leaf))
      const cy = ground - bh * 0.6
      // the darker leaves deep inside stay put, and the outer ones move
      foliage(g, puffs, x, cy, bw / 2, bh, pal, Math.round(count * 0.6), leaf, r, 2)
      g.restore()
      addShrub(puffs, { cx: x, cy, rx: bw / 2, ry: bh, near }, ground, pal, Math.round(count * 0.75), leaf, r)
    }

    const paintBack = () => {
      shrubs = []
      back.width = Math.round(w * dpr)
      back.height = Math.round(h * dpr)
      const g = back.getContext('2d')!
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, w, h)
      const r = rng(23)

      // far hills, with a few small trees on them
      fillUnder(g, far, HILL_FAR)
      for (const [fx, pal, seed] of [[0.31, MAPLE, 7], [0.4, ROUND, 8], [0.73, MAPLE, 9]] as const) {
        const x = w * fx
        const y = at(far, x) + 2 * k
        const tr = rng(seed)
        const cr = 11 * s
        g.globalAlpha = 0.8
        g.fillStyle = '#A88D72'
        g.fillRect(x - 1.2 * s, y - 22 * s, 2.4 * s, 22 * s)
        const puffs = crownPuffs(x, y - 22 * s - cr * 0.7, cr * 1.05, cr, tr)
        g.fillStyle = pal.shade
        circles(g, puffs, 0.85)
        const leaf = 3.2 * Math.max(0.7, s)
        const cy = y - 22 * s - cr * 0.7
        foliage(g, puffs, x, cy, cr, cr, pal, 20, leaf, tr, 2)
        addShrub(puffs, { cx: x, cy, rx: cr, ry: cr, near: FAR }, y, pal, 34, leaf, tr)
        g.globalAlpha = 1
      }

      // middle hills, with a big clump of autumn shrubs
      fillUnder(g, mid, HILL_MID)
      bush(g, w * 0.63, at(mid, w * 0.63) + 6 * k, 180 * s, 44 * s, MAPLE, 3, MID)
      bush(g, w * 0.05, at(mid, w * 0.05) + 6 * k, 130 * s, 30 * s, ROUND, 4, MID)

      // a path: its far stretch winds over the middle hills, its near one comes down the meadow toward us
      const crestX = w * 0.53
      const path = (x0: number, y0: number, x1: number, y1: number, wide: number, thin: number, wiggle: number) => {
        const side = (dir: number, grow: number) => {
          const pts: [number, number][] = []
          for (let i = 0; i <= 30; i++) {
            const t = i / 30
            const e = t * t * (3 - 2 * t)
            const y = y0 + (y1 - y0) * Math.pow(t, 0.8)
            const x = x0 + (x1 - x0) * e + Math.sin(t * Math.PI * 1.5) * wiggle * (1 - t)
            const half = thin + (wide - thin) * Math.pow(1 - t, 1.6) + grow * (1 - t)
            pts.push([x + dir * half, y])
          }
          return pts
        }
        for (const [fill, grow] of [[PATH_EDGE, 3 * s], [PATH, 0]] as const) {
          const L = side(-1, grow)
          const R = side(1, grow)
          g.fillStyle = fill
          g.beginPath()
          L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
          for (let i = R.length - 1; i >= 0; i--) g.lineTo(R[i][0], R[i][1])
          g.closePath()
          g.fill()
        }
      }
      path(crestX + 4 * s, at(near, crestX) + 8 * k, w * 0.6, at(mid, w * 0.6) + 2 * k, 9 * s, 1.5 * s, -14 * s)

      // the near meadow
      const mg = g.createLinearGradient(0, h * 0.66, 0, h)
      mg.addColorStop(0, MEADOW_TOP)
      mg.addColorStop(1, MEADOW_LOW)
      fillUnder(g, near, mg)
      path(w * 0.4, h + 8 * k, crestX, at(near, crestX) + 3 * k, 76 * s, 3 * s, 80 * s)

      // tufts of grass over the meadow and along the middle hills
      const tuft = (x: number, y: number, size: number) => {
        for (let j = -2; j <= 2; j++) {
          const bx = x + j * size * 0.35
          g.moveTo(bx - size * 0.16, y)
          g.lineTo(bx + j * size * 0.12, y - size * (0.9 - Math.abs(j) * 0.22))
          g.lineTo(bx + size * 0.16, y)
        }
      }
      g.fillStyle = TUFT
      g.beginPath()
      for (let i = 0; i < Math.round(w / 34); i++) {
        const x = r() * w
        const y = at(near, x) + 6 * k + r() * (bandTop - at(near, x) - 6 * k)
        tuft(x, y, (6 + r() * 5) * k)
      }
      g.fill()
      g.fillStyle = '#ADD978'
      g.beginPath()
      for (let i = 0; i < Math.round(w / 60); i++) {
        const x = r() * w
        tuft(x, at(mid, x) + (8 + r() * 20) * k, (4 + r() * 3) * k)
      }
      g.fill()

      // shrubs on the meadow
      bush(g, w * 0.25, at(near, w * 0.25) + 8 * k, 120 * s, 32 * s, ROUND, 5, NEAR)
      bush(g, w * 0.8, at(near, w * 0.8) + 10 * k, 110 * s, 28 * s, MAPLE, 6, NEAR)

      // a few leaves already lying in the grass
      for (let i = 0; i < Math.round(w / 60); i++) {
        const x = r() * w
        const y = at(near, x) + 10 * k + r() * (bandTop - at(near, x) - 12 * k)
        g.save()
        g.translate(x, y)
        g.rotate(r() * 6.3)
        g.scale(1, 0.55)
        g.fillStyle = TONES[Math.floor(r() * 6)]
        leafPath(g, SHAPES[Math.floor(r() * 3)], (4 + r() * 3) * Math.max(0.75, s))
        g.fill()
        g.restore()
      }
    }

    type TreeSpec = {
      /** foot of the trunk, its bend, and the fork where the limbs spread into the crown */
      bx: number
      by: number
      qx: number
      qy: number
      tx: number
      ty: number
      trunk: number
      cx: number
      cy: number
      rx: number
      ry: number
    }
    /** Trunk, limbs and the depths of the crown, painted into the tree's own layer; its outer leaves become twigs. */
    const makeTree = (sp: TreeSpec, pal: Palette, shapeOdds: number[], seed: number): Tree => {
      const r = rng(seed)
      const { bx, by, qx, qy, tx, ty, trunk, cx, cy, rx, ry } = sp
      const puffs = crownPuffs(cx, cy, rx, ry, r)
      const pad = 34 * s
      const lx = Math.min(cx - rx, bx - trunk, qx - trunk) - pad
      const ly = cy - ry - pad
      const x1 = Math.max(cx + rx, bx + trunk, qx + trunk) + pad
      const y1 = Math.max(by, cy + ry) + pad
      const layer = document.createElement('canvas')
      layer.width = Math.ceil((x1 - lx) * dpr)
      layer.height = Math.ceil((y1 - ly) * dpr)
      const g = layer.getContext('2d')!
      g.setTransform(dpr, 0, 0, dpr, -lx * dpr, -ly * dpr)

      // the shade inside the crown, deep on the far side, so gaps between leaves read as depth
      const sg = g.createLinearGradient(cx - rx * 0.7, cy - ry * 0.8, cx + rx * 0.6, cy + ry * 0.8)
      sg.addColorStop(0, TONES[pal.tones[2]])
      sg.addColorStop(1, pal.shade)
      g.fillStyle = sg
      circles(g, puffs, 0.88)

      // trunk, shaded on its right
      g.fillStyle = BARK
      limb(g, bx, by, qx, qy, tx, ty, trunk, trunk * 0.5)
      g.fillStyle = BARK_SHADE
      limb(g, bx + trunk * 0.22, by, qx + trunk * 0.18, qy, tx + trunk * 0.1, ty, trunk * 0.38, trunk * 0.12)

      // limbs fanning out from the fork, each with a side branch
      g.fillStyle = BARK
      const n = 5
      for (let i = 0; i < n; i++) {
        const ang = -Math.PI * (0.1 + 0.8 * (i / (n - 1))) + (r() - 0.5) * 0.25
        const len = 0.6 + r() * 0.25
        const ex = cx + Math.cos(ang) * rx * len
        const ey = cy + Math.sin(ang) * ry * len
        const bend = (r() - 0.5) * 0.3
        const mx = (tx + ex) / 2 - (ey - ty) * bend
        const my = (ty + ey) / 2 + (ex - tx) * bend + ry * 0.08
        limb(g, tx, ty, mx, my, ex, ey, trunk * 0.4, 1.5 * s)
        const fx = tx + (ex - tx) * 0.55
        const fy = ty + (ey - ty) * 0.55
        const a2 = ang + (r() < 0.5 ? -0.55 : 0.55)
        const l2 = Math.min(rx, ry) * (0.28 + r() * 0.12)
        limb(g, fx, fy, fx + Math.cos(a2) * l2 * 0.5, fy + Math.sin(a2) * l2 * 0.5 - l2 * 0.1, fx + Math.cos(a2) * l2, fy + Math.sin(a2) * l2, trunk * 0.18, 1.1 * s)
      }

      // leaves deeper in the crown, in the darker tones; branches still show between them
      const leaf = 10.5 * Math.max(0.68, s)
      const area = Math.PI * rx * ry
      foliage(g, puffs, cx, cy, rx, ry, pal, Math.round(area / (1.8 * leaf * leaf)), leaf * 0.85, r, 2)
      // and a ragged, leafy outline
      const edge = Math.round((Math.PI * (rx + ry)) / (leaf * 0.55))
      for (let i = 0; i < edge; i++) {
        const a = r() * Math.PI * 2
        const x = cx + Math.cos(a) * rx * (0.9 + r() * 0.1)
        const y = cy + Math.sin(a) * ry * (0.88 + r() * 0.1)
        const lit = clamp(0.5 - 0.45 * Math.cos(a) - 0.55 * Math.sin(a) + (r() - 0.5) * 0.5, 0, 0.999)
        g.save()
        g.translate(x, y)
        g.rotate(a + Math.PI / 2 + (r() - 0.5) * 1.2)
        g.fillStyle = TONES[pal.tones[Math.min(pal.tones.length - 1, Math.floor((1 - lit) * pal.tones.length))]]
        leafPath(g, r() < 0.5 ? 'oval' : 'birch', leaf * (0.75 + r() * 0.4))
        g.fill()
        g.restore()
      }

      // the outer leaves, which the wind and the pointer move
      const twigs: (Twig & { lit: number })[] = []
      const want = Math.round(area / (1.55 * leaf * leaf))
      for (let i = 0; i < want; i++) {
        const p = puffs[Math.floor(r() * puffs.length)]
        const a = r() * Math.PI * 2
        const d = Math.sqrt(r()) * p.r * 1.02
        const x = p.x + Math.cos(a) * d
        const y = p.y + Math.sin(a) * d
        const lit = clamp(0.55 - 0.5 * ((x - cx) / rx) - 0.6 * ((y - cy) / ry) + (r() - 0.5) * 0.55, 0, 0.999)
        const tone = pal.tones[Math.min(pal.tones.length - 1, Math.floor((1 - lit) * pal.tones.length))]
        const u = r()
        const shape = u < shapeOdds[0] ? 0 : u < shapeOdds[0] + shapeOdds[1] ? 1 : 2
        twigs.push({
          x,
          y,
          rot: Math.atan2(y - cy, x - cx) + Math.PI / 2 + (r() - 0.5) * 1.4,
          size: leaf * (0.85 + r() * 0.4),
          img: spriteOf(tone, shape),
          ox: 0,
          oy: 0,
          vx: 0,
          vy: 0,
          ph: r() * 6.3,
          lit,
        })
      }
      // the shaded leaves first, so the lit ones lie on top
      twigs.sort((a, b) => a.lit - b.lit)
      return { near: 1, bx, by, cx, cy, rx, ry, layer, lx, ly, twigs, ph: r() * 6.3 }
    }

    const makeCloud = (cw: number, seed: number) => {
      const r = rng(seed)
      const ch = cw * 0.45
      const c = document.createElement('canvas')
      c.width = Math.ceil(cw * dpr)
      c.height = Math.ceil(ch * dpr)
      const g = c.getContext('2d')!
      g.scale(dpr, dpr)
      const puffs: Puff[] = []
      const n = 6 + Math.floor(r() * 3)
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n
        const pr = ch * (0.22 + 0.34 * Math.sin(Math.PI * t)) * (0.8 + r() * 0.4)
        puffs.push({ x: cw * (0.12 + 0.76 * t), y: ch - pr * (0.9 + r() * 0.3), r: pr })
      }
      g.fillStyle = '#DCE8F5'
      circles(g, puffs)
      g.fillRect(cw * 0.1, ch * 0.72, cw * 0.8, ch * 0.28)
      g.fillStyle = '#FFF8EC'
      circles(g, puffs, 0.8, -ch * 0.04, -ch * 0.05)
      // fade toward the top so it melts into the page
      g.globalCompositeOperation = 'destination-in'
      const fade = g.createLinearGradient(0, 0, 0, ch)
      fade.addColorStop(0, 'rgba(0, 0, 0, 0)')
      fade.addColorStop(0.5, 'rgba(0, 0, 0, 0.7)')
      fade.addColorStop(1, 'rgba(0, 0, 0, 1)')
      g.fillStyle = fade
      g.fillRect(0, 0, cw, ch)
      return c
    }

    const build = () => {
      makeSprites()
      paintBack()
      // the round tree stands on the left; the big maple leans in from beyond the right edge
      const lrx = 100 * s
      const lry = 82 * s
      const lcx = Math.max(w * 0.11, lrx + 14 * s)
      const lground = at(near, lcx) + 6 * k
      const lcy = lground - lry - 74 * s
      const brx = 205 * s
      const bry = 140 * s
      const bcx = w - brx - 14 * s
      const bcy = Math.max(bry + 16 * k, h * 0.34)
      trees = [
        makeTree(
          { bx: lcx + 4 * s, by: lground, qx: lcx - 4 * s, qy: lcy + lry, tx: lcx, ty: lcy + lry * 0.4, trunk: 17 * s, cx: lcx, cy: lcy, rx: lrx, ry: lry },
          ROUND,
          [0.1, 0.45, 0.45],
          41,
        ),
        makeTree(
          {
            bx: w - 18 * s,
            by: bandTop + 8 * k,
            qx: w - 34 * s,
            qy: bcy + bry * 1.25,
            tx: bcx + brx * 0.42,
            ty: bcy + bry * 0.7,
            trunk: 58 * s,
            cx: bcx,
            cy: bcy,
            rx: brx,
            ry: bry,
          },
          MAPLE,
          [0.55, 0.3, 0.15],
          42,
        ),
      ]
      // faint clouds, low behind the hills
      clouds = [0.14, 0.5, 0.88].map((fx, i) => {
        const cw = (420 + i * 80) * Math.max(0.6, s)
        const ch = cw * 0.45
        return { img: makeCloud(cw, 90 + i), x: w * fx - cw / 2, y: at(far, w * fx) - ch * (0.78 + 0.1 * i), w: cw, h: ch, drift: 0.7 + i * 0.2 }
      })
      garden = plantGarden({ w, ground: bandTop + 4 * k, k: Math.max(0.62, k * Math.min(1, Math.max(0.72, w / 900))), dpr, palette: DAY })
      // grass along the front
      blades = []
      backBlades = []
      for (let x = -8; x < w + 8; x += rand(3.4, 5.6) * Math.max(0.75, k)) {
        blades.push({ x, h: rand(8, 22) * k, w: rand(4, 7) * k, lean: rand(-4, 4) * k, ph: rand(0, 6.3), bend: 0 })
      }
      for (let x = -8; x < w + 8; x += rand(4, 7) * Math.max(0.75, k)) {
        backBlades.push({ x, h: rand(12, 28) * k, w: rand(4, 7) * k, lean: rand(-5, 5) * k, ph: rand(0, 6.3), bend: 0 })
      }
    }

    // ---------- wind ----------
    /** how hard the breeze is blowing, 0 (calm) to about 1 (a gust) */
    const gustAt = (t: number) =>
      0.6 * Math.pow(Math.max(0, Math.sin(t * 0.17 + 0.6)), 2) + 0.5 * Math.pow(Math.max(0, Math.sin(t * 0.43 + 2.2)), 4)
    /** the breeze blows from the right, px/s */
    const windAt = (g: number) => -(14 + 80 * g) * k

    // ---------- pointer ----------
    let px = -1e4
    let py = -1e4
    let pvx = 0
    let pvy = 0
    let pt = 0
    const setPointer = (cx: number, cy: number, ts: number) => {
      const rect = canvas.getBoundingClientRect()
      const x = cx - rect.left
      const y = cy - rect.top
      const dt = (ts - pt) / 1000
      if (pt && dt > 0 && dt < 0.2 && px > -1e3) {
        pvx = pvx * 0.5 + ((x - px) / dt) * 0.5
        pvy = pvy * 0.5 + ((y - py) / dt) * 0.5
      } else {
        pvx = 0
        pvy = 0
      }
      px = x
      py = y
      pt = ts
    }
    const clearPointer = () => {
      px = -1e4
      py = -1e4
      pvx = 0
      pvy = 0
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      setPointer(e.clientX, e.clientY, e.timeStamp || performance.now())
    }

    // ---------- leaves in the air ----------
    const spawnFrom = (tree: Tree, burst = false) => {
      if (flyers.length > 80) flyers.shift()
      const tw = tree.twigs[Math.floor(Math.random() * tree.twigs.length)]
      if (!tw) return
      flyers.push({
        x: tw.x,
        y: tw.y,
        vx: burst ? rand(-40, 10) * k : 0,
        vy: rand(0, 10) * k,
        rot: tw.rot,
        vr: rand(-2.2, 2.2),
        flip: rand(0, 6.3),
        vflip: rand(2.4, 6) * (Math.random() < 0.5 ? -1 : 1),
        size: tw.size,
        img: tw.img,
        ph: rand(0, 6.3),
        depth: rand(0.05, 0.95),
        rest: -1,
      })
    }
    const spawnFromEdge = () => {
      if (flyers.length > 80) flyers.shift()
      const tone = MAPLE.tones[Math.floor(Math.random() * MAPLE.tones.length)]
      flyers.push({
        x: w + 12,
        y: rand(0.15, 0.65) * h,
        vx: windAt(0.8),
        vy: 0,
        rot: rand(0, 6.3),
        vr: rand(-3, 3),
        flip: rand(0, 6.3),
        vflip: rand(3, 7),
        size: rand(5.5, 8) * Math.max(0.72, s),
        img: spriteOf(tone, Math.floor(Math.random() * 3)),
        ph: rand(0, 6.3),
        depth: rand(0.05, 0.95),
        rest: -1,
      })
    }

    const seedFlyers = () => {
      flyers = []
      const big = trees[1]
      for (let i = 0; i < 10; i++) {
        spawnFrom(big)
        const f = flyers[flyers.length - 1]
        f.x -= rand(40, w * 0.7)
        f.y = rand(f.y, at(near, f.x) - 10 * k)
      }
      for (let i = 0; i < 8; i++) {
        spawnFrom(trees[i % 2])
        const f = flyers[flyers.length - 1]
        f.x = rand(0.05, 0.95) * w
        f.y = at(near, f.x) + f.depth * (bandTop - at(near, f.x))
        f.rest = rand(0, 3)
        f.flip = 0
      }
    }

    // ---------- simulation ----------
    let nextLeaf = 0
    const step = (dt: number, t: number) => {
      const gust = gustAt(t)
      const wind = windAt(gust)
      const active = px > -40 && px < w + 40 && py > -40 && py < h + 40
      const speed = Math.hypot(pvx, pvy)
      // the pointer's own motion, softened, so a quick swipe nudges rather than flings
      const cap = speed > 500 ? 500 / speed : 1
      const mvx = pvx * 0.45 * cap
      const mvy = pvy * 0.45 * cap
      pvx *= 1 - Math.min(1, dt * 6)
      pvy *= 1 - Math.min(1, dt * 6)

      // new leaves come loose, more of them in a gust; strong gusts also bring some in from beyond the edge
      nextLeaf -= dt * (1 + 3 * gust)
      if (nextLeaf <= 0) {
        spawnFrom(Math.random() < 0.78 ? trees[1] : trees[0])
        nextLeaf = rand(0.5, 1.4)
      }
      if (gust > 0.4 && Math.random() < (gust - 0.4) * 2.2 * dt) spawnFromEdge()

      // leaves in the air ride the breeze; the air flows around the pointer like a stream around a stone
      const a = Math.max(26, 46 * s)
      for (const l of flyers) {
        if (l.rest >= 0) {
          l.rest += dt
          if (gust > 0.65 && Math.random() < 0.05 * gust * dt) {
            l.rest = -1
            l.vy = -rand(40, 80) * k
            l.vx = wind * 0.6
          }
          continue
        }
        const fall = (34 - 26 * gust + Math.sin(t * 1.7 + l.ph) * 10 * gust) * k
        l.vy += (fall - l.vy) * 1.3 * dt
        l.vx += (wind + Math.sin(t * 2.3 + l.ph) * 30 * k - l.vx) * 1.5 * dt
        let mx = l.vx
        let my = l.vy
        if (active) {
          const dx = l.x - px
          const dy = l.y - py
          const r2 = dx * dx + dy * dy
          if (r2 < 64 * a * a) {
            // potential flow past a cylinder of radius a, for the stream as seen from the moving pointer
            const ux = l.vx - mvx
            const uy = l.vy - mvy
            const r4 = r2 * r2 || 1
            const A = (a * a * (dx * dx - dy * dy)) / r4
            const B = (2 * a * a * dx * dy) / r4
            const fade = r2 > 36 * a * a ? (64 * a * a - r2) / (28 * a * a) : 1
            mx = mvx + ux - (ux * A + uy * B) * fade
            my = mvy + uy - (ux * B - uy * A) * fade
          }
        }
        l.x += mx * dt
        l.y += my * dt
        if (active) {
          // never inside the pointer: a leaf it catches up with is pushed out to its edge
          const dx = l.x - px
          const dy = l.y - py
          const d = Math.hypot(dx, dy)
          if (d < a) {
            const nx = d ? dx / d : 0
            const ny = d ? dy / d : -1
            l.x = px + nx * a
            l.y = py + ny * a
            const vn = l.vx * nx + l.vy * ny
            if (vn < 0) {
              l.vx -= vn * nx
              l.vy -= vn * ny
            }
            l.vr += rand(-1, 1)
          }
        }
        l.rot += l.vr * dt
        l.vr *= 1 - Math.min(1, 0.6 * dt)
        l.flip += l.vflip * dt
        const gy = at(near, l.x) + l.depth * (bandTop - at(near, l.x))
        if (l.y >= gy && l.vy > 0) {
          l.y = gy
          l.rest = 0
          l.flip = 0
          l.vx = 0
          l.vy = 0
        }
      }
      flyers = flyers.filter((l) => l.x > -30 && l.x < w + 40 && l.y > -60 && l.rest < 9)

      // leaves on the trees and bushes: springs that the wind sways and the pointer pushes, but never lets go of
      const stir = (crown: Crown, lean: number, foot: number) => {
        const { near } = crown
        const R = Math.max(40, 66 * s) * (0.4 + 0.6 * near)
        const K = 150
        const C = 11
        const push = 1.5 * K * R * near
        const sway = (0.6 + 2.2 * gust) * s * near
        const close = active && Math.abs(px - crown.cx) < crown.rx + R && Math.abs(py - crown.cy) < crown.ry + R
        for (const tw of crown.twigs) {
          const gx = Math.sin(t * 3.1 + tw.ph) * sway
          const gy = Math.cos(t * 2.3 + tw.ph * 1.3) * sway * 0.5
          let fx = 0
          let fy = 0
          if (close) {
            const wx = tw.x + lean * (tw.y - foot) + tw.ox
            const wy = tw.y + tw.oy
            const dx = wx - px
            const dy = wy - py
            const d = Math.hypot(dx, dy)
            if (d < R) {
              const f = 1 - d / R
              const nx = d > 0.5 ? dx / d : Math.cos(tw.ph)
              const ny = d > 0.5 ? dy / d : Math.sin(tw.ph)
              fx = nx * push * f * f + mvx * 3 * f * near
              fy = ny * push * f * f + mvy * 3 * f * near
              // straining against the stem
              fx += (Math.random() - 0.5) * 900 * f * near
              fy += (Math.random() - 0.5) * 900 * f * near
            }
          }
          tw.vx += (fx - K * (tw.ox - gx) - C * tw.vx) * dt
          tw.vy += (fy - K * (tw.oy - gy) - C * tw.vy) * dt
          tw.ox += tw.vx * dt
          tw.oy += tw.vy * dt
        }
      }
      for (const tree of trees) stir(tree, -(0.004 + 0.016 * gust) + 0.004 * Math.sin(t * 1.1 + tree.ph), tree.by)
      for (const shrub of shrubs) stir(shrub, 0, 0)

      garden?.move(dt, { x: px, y: py, vx: mvx, active })

      // grass bends away from the pointer
      const reachG = 54 * k
      const nearGrass = active && py > bandTop - 70 * k && py < h + 30
      for (const list of [blades, backBlades]) {
        for (const b of list) {
          let target = 0
          if (nearGrass) {
            const dx = b.x - px
            if (Math.abs(dx) < reachG) target = Math.sign(dx || 1) * (1 - Math.abs(dx) / reachG) * 14 * k
          }
          b.bend += (target - b.bend) * Math.min(1, dt * (target ? 12 : 4))
        }
      }

      // clouds drift with the breeze, and come round again
      for (const c of clouds) {
        c.x += wind * 0.1 * c.drift * dt
        if (c.x + c.w < -10) c.x += w + c.w + 20
      }
    }

    // ---------- drawing ----------
    const drawBlades = (list: Blade[], base: number, color: string, t: number, gust: number) => {
      const lean = -(3 + 8 * gust) * k
      ctx.fillStyle = color
      ctx.beginPath()
      for (const b of list) {
        const tip = b.x + b.lean + lean + Math.sin(t * 2.2 + b.ph + b.x * 0.012) * (1.2 + 2.6 * gust) * k + b.bend
        const off = tip - b.x
        ctx.moveTo(b.x - b.w / 2, base)
        ctx.quadraticCurveTo(b.x - b.w * 0.18 + off * 0.35, base - b.h * 0.55, tip, base - b.h)
        ctx.quadraticCurveTo(b.x + b.w * 0.2 + off * 0.35, base - b.h * 0.5, b.x + b.w / 2, base)
        ctx.closePath()
      }
      ctx.fill()
    }

    const draw = (t: number, still = false) => {
      const gust = still ? 0.3 : gustAt(t)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      ctx.globalAlpha = 0.55
      for (const c of clouds) ctx.drawImage(c.img, c.x, c.y, c.w, c.h)
      ctx.globalAlpha = 1
      ctx.drawImage(back, 0, 0, w, h)

      for (const shrub of shrubs) {
        for (const tw of shrub.twigs) {
          stamp(tw.img, tw.x + tw.ox, tw.y + tw.oy, tw.size, tw.rot + tw.ox * 0.04 + (still ? 0 : Math.sin(t * 4 + tw.ph) * 0.08 * (0.4 + gust)))
        }
      }

      for (const tree of trees) {
        const lean = still ? -0.008 : -(0.004 + 0.016 * gust) + 0.004 * Math.sin(t * 1.1 + tree.ph)
        ctx.setTransform(dpr, 0, dpr * lean, dpr, -dpr * lean * tree.by, 0)
        ctx.drawImage(tree.layer, tree.lx, tree.ly, tree.layer.width / dpr, tree.layer.height / dpr)
        for (const tw of tree.twigs) {
          const x = tw.x + lean * (tw.y - tree.by) + tw.ox
          const y = tw.y + tw.oy
          stamp(tw.img, x, y, tw.size, tw.rot + tw.ox * 0.04 + (still ? 0 : Math.sin(t * 4 + tw.ph) * 0.08 * (0.4 + gust)))
        }
      }

      for (const l of flyers) {
        if (l.rest >= 0) {
          ctx.globalAlpha = l.rest > 7.5 ? Math.max(0, (9 - l.rest) / 1.5) : 1
          stamp(l.img, l.x, l.y, l.size, l.rot, 1)
        } else {
          ctx.globalAlpha = 1
          const sq = Math.cos(l.flip)
          stamp(l.img, l.x, l.y, l.size, l.rot, Math.abs(sq) < 0.18 ? 0.18 : Math.abs(sq))
        }
      }
      ctx.globalAlpha = 1
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      drawBlades(backBlades, bandTop + 2 * k, BLADE_BACK, t, gust)
      garden?.draw(ctx, t, -(2 + 6 * gust) * k, gust, still)
      ctx.fillStyle = GROUND
      ctx.fillRect(0, bandTop, w, h - bandTop + 1)
      drawBlades(blades, bandTop + 4 * k, GROUND, t, gust)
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
      layout()
      build()
      seedFlyers()
      draw(performance.now() / 1000, reduce)
    }

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()
    if (reduce) return () => ro.disconnect()

    // only where there is a real mouse: on phones the scene just moves by itself
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', clearPointer)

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
      document.removeEventListener('pointerleave', clearPointer)
      document.removeEventListener('visibilitychange', start)
    }
  }, [])

  return <canvas ref={canvasRef} className={`pointer-events-none block w-full ${className}`} aria-hidden />
}
