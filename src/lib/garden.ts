/**
 * The medicinal plants in the footer: lavender, chamomile and foxglove, growing in beds along the front of the scene.
 * The day and the night garden plant the same beds in the same places, each with its own palette, so switching themes
 * feels like time passing in one garden.
 *
 * Flower heads are painted once per resize and stamped onto curved stems, which sway in the breeze and, where there
 * is a mouse, lean out of the pointer's way and spring back.
 */

export type GardenPalette = {
  stem: string
  leaf: string
  /** dark, middle and light tone of the flower */
  lavender: [string, string, string]
  /** the same for each colour of foxglove, then the inside of the bell and its freckles */
  foxglove: [dark: string, mid: string, light: string, inside: string, freckle: string][]
  petal: string
  petalShade: string
  eye: string
  eyeShade: string
}

export const DAY: GardenPalette = {
  stem: '#4F7F5C',
  leaf: '#5F9068',
  lavender: ['#7B62B5', '#9A82CF', '#BFADE6'],
  foxglove: [
    ['#A9538F', '#C978AF', '#E3A6CD', '#F8E3EF', '#9A3F7E'],
    ['#8E6BB4', '#AF8DCF', '#D0B7E6', '#F3EAFA', '#7A53A3'],
  ],
  petal: '#FFFFFF',
  petalShade: '#DFE7EC',
  eye: '#F4C33C',
  eyeShade: '#D9962A',
}

/** the same plants by moonlight: silvery blue flowers on dark blue-green stems */
export const NIGHT: GardenPalette = {
  stem: '#3B6A75',
  leaf: '#2A5662',
  lavender: ['#42568A', '#667FB6', '#98B0DC'],
  foxglove: [
    ['#46608C', '#6C89B6', '#9DB7DA', '#C6D8EE', '#3E5681'],
    ['#426880', '#6690A8', '#98BDCE', '#C2DCE6', '#3A5E74'],
  ],
  petal: '#B7CCE4',
  petalShade: '#7893B4',
  eye: '#A5A27F',
  eyeShade: '#6C7466',
}

type Kind = 'lavender' | 'chamomile' | 'foxglove'
/** A painted flower head, and where on it the stem joins (all in css px). */
type Head = { img: HTMLCanvasElement; w: number; h: number; ax: number; ay: number }
type Plant = {
  kind: Kind
  x: number
  y: number
  /** length of the bare stem, below the flower head */
  h: number
  lean: number
  size: number
  head: Head
  ph: number
  back: boolean
  /** springy sideways push from the pointer */
  bend: number
  v: number
}
export type Pointer = { x: number; y: number; vx: number; active: boolean }

const TAU = Math.PI * 2
const LAVENDER_H = 36
const FOXGLOVE_H = 74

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

/** An empty head, with the origin of its drawing at the point where the stem joins. */
function blank(w: number, h: number, ax: number, ay: number, scale: number, dpr: number): [Head, CanvasRenderingContext2D] {
  const img = document.createElement('canvas')
  img.width = Math.ceil(w * scale * dpr)
  img.height = Math.ceil(h * scale * dpr)
  const g = img.getContext('2d')!
  g.scale(scale * dpr, scale * dpr)
  g.translate(ax, ay)
  return [{ img, w: w * scale, h: h * scale, ax: ax * scale, ay: ay * scale }, g]
}

/** A spike of small buds in rings, with a gap below the lowest ring. */
function lavenderHead(pal: GardenPalette, r: () => number, scale: number, dpr: number) {
  const [head, g] = blank(20, LAVENDER_H + 8, 10, LAVENDER_H + 4, scale, dpr)
  g.strokeStyle = pal.stem
  g.lineWidth = 1.3
  g.beginPath()
  g.moveTo(0, 2)
  g.lineTo(0, -LAVENDER_H + 6)
  g.stroke()
  const rings = 8
  for (let i = 0; i < rings; i++) {
    const t = i / (rings - 1)
    const y = i === 0 ? -1 : -5.5 - (i - 1) * 4
    const half = 5.2 * (1 - 0.55 * t * t) * (i === 0 ? 0.75 : 1)
    const n = i > 5 ? 3 : 5
    for (let j = 0; j < n; j++) {
      const u = (j / (n - 1)) * 2 - 1
      g.save()
      g.translate(u * half * 0.75, y - (1 - Math.abs(u)) * 0.8)
      g.rotate(u * 0.75 + (r() - 0.5) * 0.2)
      // the light falls from the left
      g.fillStyle = pal.lavender[u < -0.2 ? (r() < 0.7 ? 2 : 1) : u < 0.4 ? 1 : 0]
      g.beginPath()
      g.ellipse(0, -1.8, 1.6, 3.2, 0, 0, TAU)
      g.fill()
      g.restore()
    }
  }
  return head
}

/** A spire of hanging bells, large at the bottom and closing to buds at the tip. */
function foxgloveHead(pal: GardenPalette, tones: GardenPalette['foxglove'][number], r: () => number, scale: number, dpr: number) {
  const [dark, mid, light, inside, freckle] = tones
  const [head, g] = blank(48, FOXGLOVE_H + 22, 24, FOXGLOVE_H + 5, scale, dpr)
  g.strokeStyle = pal.stem
  g.lineCap = 'round'
  g.lineWidth = 2
  g.beginPath()
  g.moveTo(0, 2)
  g.lineTo(0, -FOXGLOVE_H + 1)
  g.stroke()
  const n = 19
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1)
    const len = 14.5 * Math.pow(1 - t, 0.75) + 2.6
    const side = i % 3 === 0 ? -1 : i % 3 === 1 ? 1 : (r() - 0.5) * 0.6
    g.save()
    g.translate(side * 1.4, -t * FOXGLOVE_H)
    g.rotate(-side * (0.95 + 0.25 * t))
    if (t > 0.8) {
      g.fillStyle = t > 0.92 ? pal.leaf : mid
      g.beginPath()
      g.ellipse(0, len * 0.45, len * 0.36, len * 0.6, 0, 0, TAU)
      g.fill()
      g.restore()
      continue
    }
    const wide = len * 0.36
    const bell = () => {
      g.beginPath()
      g.moveTo(-len * 0.13, 0)
      g.bezierCurveTo(-len * 0.34, len * 0.2, -len * 0.27, len * 0.7, -wide, len)
      g.quadraticCurveTo(0, len * 1.22, wide, len)
      g.bezierCurveTo(len * 0.27, len * 0.7, len * 0.34, len * 0.2, len * 0.13, 0)
      g.closePath()
    }
    g.fillStyle = side > 0.4 ? dark : mid
    bell()
    g.fill()
    g.save()
    bell()
    g.clip()
    g.fillStyle = side > 0.4 ? mid : light
    g.beginPath()
    g.ellipse(-len * 0.17, len * 0.5, len * 0.12, len * 0.5, 0, 0, TAU)
    g.fill()
    g.restore()
    // the open mouth, pale and freckled
    g.fillStyle = light
    g.beginPath()
    g.ellipse(0, len, wide * 1.08, len * 0.17, 0, 0, TAU)
    g.fill()
    g.fillStyle = inside
    g.beginPath()
    g.ellipse(0, len * 1.01, wide * 0.78, len * 0.105, 0, 0, TAU)
    g.fill()
    if (len > 8) {
      g.fillStyle = freckle
      for (const fx of [-0.4, 0.05, 0.45]) {
        g.beginPath()
        g.arc(fx * wide, len * (1.0 + 0.04 * Math.abs(fx)), 0.55, 0, TAU)
        g.fill()
      }
    }
    g.restore()
  }
  return head
}

/** A daisy seen a little from the side: `tilt` 1 faces us, lower values look up at the sky. */
function chamomileHead(pal: GardenPalette, tilt: number, r: () => number, scale: number, dpr: number) {
  const [head, g] = blank(26, 26, 13, 15, scale, dpr)
  const n = 13
  const turn = r() * TAU
  for (let i = 0; i < n; i++) {
    const a = turn + (i / n) * TAU
    g.save()
    g.scale(1, tilt)
    g.rotate(a)
    const len = 10 + r() * 1.2
    g.fillStyle = pal.petalShade
    g.beginPath()
    g.ellipse(len * 0.55, 0.45, len * 0.5, 2.15, 0, 0, TAU)
    g.fill()
    g.fillStyle = pal.petal
    g.beginPath()
    g.ellipse(len * 0.55, -0.15, len * 0.48, 1.75, 0, 0, TAU)
    g.fill()
    g.restore()
  }
  // the domed yellow middle
  g.fillStyle = pal.eyeShade
  g.beginPath()
  g.ellipse(0, -0.4, 3.9, 3.9 * (0.5 + 0.5 * tilt), 0, 0, TAU)
  g.fill()
  g.fillStyle = pal.eye
  g.beginPath()
  g.ellipse(-0.5, -1.2, 3.1, 2.9 * (0.5 + 0.5 * tilt), 0, 0, TAU)
  g.fill()
  return head
}

/** What grows along the front, in order; the row repeats until it reaches the right edge. */
const BEDS: { kind: Kind; n: number }[] = [
  { kind: 'lavender', n: 9 },
  { kind: 'chamomile', n: 7 },
  { kind: 'foxglove', n: 3 },
  { kind: 'lavender', n: 8 },
  { kind: 'chamomile', n: 8 },
  { kind: 'lavender', n: 7 },
  { kind: 'foxglove', n: 4 },
  { kind: 'chamomile', n: 6 },
]
const HEIGHT: Record<Kind, [min: number, max: number]> = { lavender: [20, 62], chamomile: [16, 56], foxglove: [28, 70] }

export type Garden = ReturnType<typeof plantGarden>

/**
 * Plants the beds. `k` is the size of the plants (1 on a desktop), `ground` the y they grow from, and `gaps` are
 * stretches of the width kept clear, for a path or the moon's reflection.
 */
export function plantGarden(o: { w: number; ground: number; k: number; dpr: number; palette: GardenPalette; gaps?: [from: number, to: number][] }) {
  const { w, ground, k, dpr, palette: pal, gaps = [] } = o
  const r = rng(71)
  const heads: Record<Kind, Head[]> = {
    lavender: [0, 1, 2].map(() => lavenderHead(pal, r, k, dpr)),
    foxglove: pal.foxglove.map((tones) => foxgloveHead(pal, tones, r, k, dpr)),
    chamomile: [0.95, 0.75, 0.5].map((tilt) => chamomileHead(pal, tilt, r, k, dpr)),
  }
  const plants: Plant[] = []
  const step = 84 * k
  const count = Math.ceil(w / step) + 1
  for (let i = 0; i < count; i++) {
    const { kind, n } = BEDS[i % BEDS.length]
    const middle = (i + 0.1 + (r() - 0.5) * 0.3) * step
    const [lo, hi] = HEIGHT[kind]
    for (let j = 0; j < n; j++) {
      const off = ((j + 0.5) / n) * 2 - 1 + (r() - 0.5) * 0.25
      const x = middle + off * (kind === 'foxglove' ? 30 : 42) * k
      // tallest in the middle of its bed
      const h = (lo + (hi - lo) * (0.35 + 0.65 * r()) * (1 - 0.45 * off * off)) * k
      const plant: Plant = {
        kind,
        x,
        y: ground,
        h,
        lean: (off * 9 + (r() - 0.5) * 7) * k,
        size: 0.82 + r() * 0.18,
        head: heads[kind][Math.floor(r() * heads[kind].length)],
        ph: r() * TAU,
        back: r() < 0.45,
        bend: 0,
        v: 0,
      }
      if (!gaps.some(([a, b]) => x > a && x < b)) plants.push(plant)
    }
  }
  // the ones at the back stand a little taller, and foxgloves always stand behind
  for (const p of plants) {
    if (p.kind === 'foxglove') p.back = true
    else if (p.back) p.h *= 1.18
  }

  const move = (dt: number, pointer: Pointer) => {
    const reach = 74 * k
    for (const p of plants) {
      let force = 0
      if (pointer.active && Math.abs(p.x - pointer.x) < reach * 1.8) {
        const dx = p.x + p.lean + p.bend - pointer.x
        // the pointer pushes on the whole plant, from the ground to the tip of its flower
        const top = p.y - p.h - (p.kind === 'foxglove' ? FOXGLOVE_H : p.kind === 'lavender' ? LAVENDER_H : 8) * k
        const dy = pointer.y < top ? top - pointer.y : 0
        const d = Math.hypot(dx, dy)
        if (d < reach && pointer.y < p.y + 20 * k) {
          const f = 1 - d / reach
          force = (dx < 0 ? -1 : 1) * f * 4200 * k + pointer.vx * 3 * f
        }
      }
      p.v += (force - 85 * p.bend - 9 * p.v) * dt
      p.bend += p.v * dt
      const most = 34 * k
      if (Math.abs(p.bend) > most) {
        p.bend = Math.sign(p.bend) * most
        p.v = 0
      }
    }
  }

  /** `wind` is how far the breeze leans the plants, in css px; `gust` (0 to 1) how hard they tremble. */
  const draw = (ctx: CanvasRenderingContext2D, t: number, wind: number, gust: number, still: boolean) => {
    for (const back of [true, false]) {
      const row = plants.filter((p) => p.back === back)
      const placed = row.map((p) => {
        const tall = p.h / (50 * k)
        const sway = still ? 0 : (Math.sin(t * 1.3 + p.ph + p.x * 0.006) * (1.6 + 2 * gust) + Math.sin(t * 2.9 + p.ph * 2) * (0.4 + gust)) * k
        const off = p.lean + (wind + sway) * tall + p.bend
        const ty = p.y - Math.sqrt(Math.max(p.h * p.h * 0.3, p.h * p.h - off * off))
        const qx = p.x + off * 0.2
        const qy = p.y - p.h * 0.6
        return { p, tx: p.x + off, ty, qx, qy }
      })
      // leaves at the foot, and along the chamomile's stems
      ctx.fillStyle = pal.leaf
      ctx.beginPath()
      for (const { p, tx, ty, qx, qy } of placed) {
        const broad = p.kind === 'foxglove'
        if (p.kind === 'chamomile') {
          for (const f of [0.35, 0.6]) {
            const mt = 1 - f
            const x = mt * mt * p.x + 2 * mt * f * qx + f * f * tx
            const y = mt * mt * p.y + 2 * mt * f * qy + f * f * ty
            for (const side of [-1, 1]) {
              for (const up of [0.35, 0.8]) {
                const ex = x + side * 6.5 * k * Math.cos(up)
                const ey = y - 6.5 * k * Math.sin(up)
                ctx.moveTo(x, y)
                ctx.lineTo(ex, ey - 0.5 * k)
                ctx.lineTo(ex, ey + 0.5 * k)
              }
            }
          }
          continue
        }
        for (const side of [-1, 1]) {
          const long = (broad ? 34 : 24) * k * p.size
          const wide = (broad ? 7 : 1.8) * k
          const ex = p.x + side * long * (broad ? 0.8 : 0.42) + p.bend * 0.3
          const ey = p.y - long * (broad ? 0.62 : 0.95)
          const cx = p.x + side * long * 0.25
          const cy = p.y - long * 0.62
          ctx.moveTo(p.x, p.y)
          ctx.quadraticCurveTo(cx - wide, cy - wide, ex, ey)
          ctx.quadraticCurveTo(cx + wide, cy + wide, p.x, p.y)
        }
      }
      ctx.fill()
      ctx.strokeStyle = pal.stem
      ctx.lineCap = 'round'
      for (const kind of ['foxglove', 'lavender', 'chamomile'] as const) {
        ctx.lineWidth = (kind === 'foxglove' ? 2.2 : 1.3) * k
        ctx.beginPath()
        for (const { p, tx, ty, qx, qy } of placed) {
          if (p.kind !== kind) continue
          ctx.moveTo(p.x, p.y + 2)
          ctx.quadraticCurveTo(qx, qy, tx, ty)
        }
        ctx.stroke()
      }
      for (const { p, tx, ty, qx, qy } of placed) {
        const { head } = p
        ctx.save()
        ctx.translate(tx, ty)
        // the flower follows the stem's own curve
        ctx.rotate(Math.atan2(tx - qx, qy - ty) * (p.kind === 'foxglove' ? 0.7 : 1))
        ctx.scale(p.size, p.size)
        ctx.drawImage(head.img, -head.ax, -head.ay, head.w, head.h)
        ctx.restore()
      }
    }
  }

  return { move, draw }
}
