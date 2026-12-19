/**
 * A climbing rose bush for the light-mode footer, drawn on canvas.
 *
 * Geometry is in plant-local units: x to the right, y up from the root, about 370 units tall.
 * The bush roots at the right edge and arches left into the empty space beside the contact copy.
 * `bend` (in px at the top of the plant) leans the whole bush; lower parts move less than the tips,
 * like a real stem flexing from its root.
 *
 * Palette: a muted crimson rose that sits between the terracotta of the autumn leaves and the
 * cool periwinkle accent of the page, with sage greens shared with the grass. Kept soft (no pure
 * reds) so it reads as illustration, not as an alert colour.
 */

export const ROSE = {
  deep: '138, 38, 58',
  mid: '184, 62, 82',
  light: '214, 104, 114',
  blush: '236, 158, 156',
}
const STEM = '74, 104, 66'
const LEAF_DARK = '86, 122, 76'
const LEAF_LIGHT = '112, 148, 92'
const SEPAL = '82, 116, 72'

export const PLANT_H = 330

type Pt = [number, number]
type Bloom = { at: Pt; size: number; bud?: boolean; nod: number; nv: number; phase: number }
type RoseLeaf = { at: Pt; angle: number; scale: number; tone: string }

export type Plant = {
  stems: { pts: Pt[]; width: number }[]
  leaves: RoseLeaf[]
  thorns: { at: Pt; dir: number }[]
  blooms: Bloom[]
  bend: number
  bendV: number
}

/** Point and heading (radians clockwise from straight up) at fraction f along a polyline. */
function along(pts: Pt[], f: number): [Pt, number] {
  const lens = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]))
  let d = f * lens.reduce((a, b) => a + b, 0)
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i] || i === lens.length - 1) {
      const u = Math.min(1, d / lens[i])
      const [x0, y0] = pts[i]
      const [x1, y1] = pts[i + 1]
      return [[x0 + (x1 - x0) * u, y0 + (y1 - y0) * u], Math.atan2(x1 - x0, y1 - y0)]
    }
    d -= lens[i]
  }
  return [pts[pts.length - 1], 0]
}

export function makePlant(): Plant {
  const stems: { pts: Pt[]; width: number; leafAt: number[] }[] = [
    // main cane, arching up and over to the left
    { pts: [[0, 0], [-4, 90], [-24, 180], [-60, 250], [-110, 300], [-150, 318]], width: 3.8, leafAt: [0.12, 0.27, 0.42, 0.56, 0.7, 0.84] },
    // long lateral reaching out over the empty space
    { pts: [[-14, 150], [-60, 190], [-120, 212], [-180, 222], [-205, 226]], width: 2.8, leafAt: [0.25, 0.5, 0.72, 0.9] },
    // upright spray
    { pts: [[-24, 180], [-14, 232], [-6, 280], [-10, 312]], width: 2.4, leafAt: [0.35, 0.7] },
    { pts: [[-60, 250], [-88, 282], [-96, 320], [-90, 350]], width: 2, leafAt: [0.5] },
    { pts: [[-120, 212], [-150, 194], [-170, 178]], width: 1.8, leafAt: [0.55] },
    { pts: [[-4, 60], [18, 86], [30, 112]], width: 1.9, leafAt: [0.5] },
  ]
  const leaves: RoseLeaf[] = []
  let side = 1
  stems.forEach((st, si) => {
    for (const f of st.leafAt) {
      const [at, dir] = along(st.pts, f)
      leaves.push({
        at,
        angle: dir + side * (0.95 + ((si + f * 10) % 3) * 0.12),
        scale: (si === 0 ? 1.45 : 1.2) * (1 - f * 0.25),
        tone: side > 0 ? LEAF_DARK : LEAF_LIGHT,
      })
      side = -side
    }
  })
  return {
    stems: stems.map(({ pts, width }) => ({ pts, width })),
    leaves,
    thorns: [
      { at: [-2, 24], dir: 1 },
      { at: [-4, 70], dir: -1 },
      { at: [-12, 128], dir: 1 },
      { at: [-40, 220], dir: -1 },
      { at: [-86, 278], dir: 1 },
      { at: [-90, 202], dir: -1 },
    ],
    blooms: [
      { at: [-158, 322], size: 26, nod: 0, nv: 0, phase: 0 },
      { at: [-212, 228], size: 22, nod: 0, nv: 0, phase: 1.7 },
      { at: [-10, 322], size: 20, nod: 0, nv: 0, phase: 2.6 },
      { at: [-90, 360], size: 10, bud: true, nod: 0, nv: 0, phase: 3.1 },
      { at: [-174, 172], size: 9, bud: true, nod: 0, nv: 0, phase: 5.2 },
      { at: [31, 122], size: 9, bud: true, nod: 0, nv: 0, phase: 4.4 },
    ],
    bend: 0,
    bendV: 0,
  }
}

/** Where a plant-local point ends up on the canvas, given the plant's lean. */
export function place(p: Plant, baseX: number, baseY: number, k: number, [x, y]: Pt, extra = 0): Pt {
  const f = y / PLANT_H
  return [baseX + (x + (p.bend + extra) * f * f) * k, baseY - y * k]
}

/** Local lean angle at height y (radians, clockwise positive) so leaves and flowers tilt with the stem. */
const leanAt = (p: Plant, y: number, k: number, extra = 0) =>
  Math.atan((2 * (p.bend + extra) * y * k) / (PLANT_H * PLANT_H * k))

/** Rough canvas bounding box of the plant, for pointer hit-testing. */
export function plantBox(baseX: number, baseY: number, k: number) {
  return { x0: baseX - 245 * k, x1: baseX + 50 * k, y0: baseY - 380 * k, y1: baseY }
}

function leaflet(ctx: CanvasRenderingContext2D, len: number, wid: number) {
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.bezierCurveTo(wid, -len * 0.25, wid * 0.8, -len * 0.8, 0, -len)
  ctx.bezierCurveTo(-wid * 0.8, -len * 0.8, -wid, -len * 0.25, 0, 0)
}

function drawRoseLeaf(ctx: CanvasRenderingContext2D, l: RoseLeaf, k: number) {
  const s = 13 * l.scale * k
  ctx.save()
  ctx.rotate(l.angle)
  // petiole
  ctx.strokeStyle = `rgba(${STEM}, 0.95)`
  ctx.lineWidth = 1.1
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(0, -s * 1.5)
  ctx.stroke()
  // a rose leaf is compound: a pair of side leaflets and one at the tip
  const parts: [number, number, number][] = [
    [-s * 0.75, -0.95, 0.8],
    [-s * 0.75, 0.95, 0.8],
    [-s * 1.5, 0, 1],
  ]
  for (const [y, rot, sc] of parts) {
    ctx.save()
    ctx.translate(0, y)
    ctx.rotate(rot)
    ctx.fillStyle = `rgba(${l.tone}, 0.95)`
    leaflet(ctx, s * sc, s * 0.42 * sc)
    ctx.fill()
    ctx.strokeStyle = 'rgba(200, 220, 180, 0.45)'
    ctx.lineWidth = 0.6
    ctx.beginPath()
    ctx.moveTo(0, -s * 0.1 * sc)
    ctx.lineTo(0, -s * 0.85 * sc)
    ctx.stroke()
    ctx.restore()
  }
  ctx.restore()
}

function drawSepals(ctx: CanvasRenderingContext2D, s: number, count: number, spread: number) {
  ctx.fillStyle = `rgba(${SEPAL}, 0.95)`
  for (let i = 0; i < count; i++) {
    const a = Math.PI / 2 + (i - (count - 1) / 2) * spread
    ctx.save()
    ctx.rotate(a - Math.PI / 2)
    ctx.beginPath()
    ctx.moveTo(-s * 0.12, 0)
    ctx.quadraticCurveTo(-s * 0.08, s * 0.6, 0, s * 0.95)
    ctx.quadraticCurveTo(s * 0.08, s * 0.6, s * 0.12, 0)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }
}

/** An open rose seen from a little above: rings of petals, lighter outside, deeper toward the heart. */
function drawBloom(ctx: CanvasRenderingContext2D, s: number) {
  ctx.save()
  // sepals peek out behind the lower edge
  ctx.save()
  ctx.translate(0, s * 0.25)
  drawSepals(ctx, s * 1.05, 5, 0.55)
  ctx.restore()
  ctx.scale(1, 0.8)
  const rings: { n: number; r: number; c: string; off: number }[] = [
    { n: 6, r: 1, c: ROSE.light, off: 0 },
    { n: 5, r: 0.78, c: ROSE.mid, off: 0.5 },
    { n: 5, r: 0.56, c: ROSE.mid, off: 1.1 },
    { n: 4, r: 0.36, c: ROSE.deep, off: 0.3 },
  ]
  for (const ring of rings) {
    const r = s * ring.r
    const pr = r * 0.56
    const d = r - pr
    for (let i = 0; i < ring.n; i++) {
      const a = ring.off + (i * Math.PI * 2) / ring.n
      ctx.beginPath()
      ctx.ellipse(Math.cos(a) * d, Math.sin(a) * d, pr, pr * 0.88, a, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(${ring.c}, 1)`
      ctx.fill()
      ctx.strokeStyle = `rgba(${ROSE.deep}, 0.45)`
      ctx.lineWidth = 0.7
      ctx.stroke()
    }
    // a soft highlight along each ring's upper rim
    ctx.beginPath()
    ctx.arc(0, -d * 0.2, r * 0.92, Math.PI * 1.15, Math.PI * 1.85)
    ctx.strokeStyle = `rgba(${ROSE.blush}, 0.55)`
    ctx.lineWidth = 1
    ctx.stroke()
  }
  // the tight spiral at the heart
  ctx.beginPath()
  for (let i = 0; i <= 40; i++) {
    const a = i * 0.32
    const rr = s * 0.04 + (i / 40) * s * 0.2
    const x = Math.cos(a) * rr
    const y = Math.sin(a) * rr
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.strokeStyle = `rgba(${ROSE.deep}, 0.9)`
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.restore()
}

/** A closed bud: a teardrop of petals wrapped by green sepals. */
function drawBud(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath()
  ctx.moveTo(0, -s * 1.5)
  ctx.bezierCurveTo(s * 0.9, -s * 0.9, s * 0.8, s * 0.4, 0, s * 0.5)
  ctx.bezierCurveTo(-s * 0.8, s * 0.4, -s * 0.9, -s * 0.9, 0, -s * 1.5)
  ctx.fillStyle = `rgba(${ROSE.mid}, 1)`
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(-s * 0.1, -s * 1.35)
  ctx.quadraticCurveTo(s * 0.55, -s * 0.6, s * 0.1, s * 0.3)
  ctx.strokeStyle = `rgba(${ROSE.deep}, 0.7)`
  ctx.lineWidth = 0.8
  ctx.stroke()
  // sepals curling up around the base
  ctx.fillStyle = `rgba(${SEPAL}, 1)`
  for (const side of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(0, s * 0.55)
    ctx.quadraticCurveTo(side * s * 0.95, s * 0.1, side * s * 0.35, -s * 0.85)
    ctx.quadraticCurveTo(side * s * 0.4, -s * 0.1, 0, s * 0.55)
    ctx.fill()
  }
  ctx.beginPath()
  ctx.ellipse(0, s * 0.6, s * 0.28, s * 0.22, 0, 0, Math.PI * 2)
  ctx.fill()
}

function strokeCurve(ctx: CanvasRenderingContext2D, pts: Pt[]) {
  ctx.beginPath()
  ctx.moveTo(pts[0][0], pts[0][1])
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2
    const my = (pts[i][1] + pts[i + 1][1]) / 2
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my)
  }
  const last = pts[pts.length - 1]
  ctx.lineTo(last[0], last[1])
  ctx.stroke()
}

/** `breeze` adds a gentle idle lean (px at the top) on top of the spring-driven bend. */
export function drawPlant(ctx: CanvasRenderingContext2D, p: Plant, baseX: number, baseY: number, k: number, breeze: number) {
  const at = (pt: Pt) => place(p, baseX, baseY, k, pt, breeze)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const st of p.stems) {
    ctx.strokeStyle = `rgba(${STEM}, 1)`
    ctx.lineWidth = st.width * k
    strokeCurve(ctx, st.pts.map(at))
  }
  ctx.fillStyle = `rgba(${STEM}, 1)`
  for (const t of p.thorns) {
    const [x, y] = at(t.at)
    ctx.beginPath()
    ctx.moveTo(x, y - 2.2 * k)
    ctx.lineTo(x + t.dir * 4.2 * k, y + 0.6 * k)
    ctx.lineTo(x, y + 2.2 * k)
    ctx.fill()
  }
  for (const l of p.leaves) {
    const [x, y] = at(l.at)
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(leanAt(p, l.at[1], k, breeze))
    drawRoseLeaf(ctx, l, k)
    ctx.restore()
  }
  for (const b of p.blooms) {
    const [x, y] = at(b.at)
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(leanAt(p, b.at[1], k, breeze) + b.nod)
    if (b.bud) drawBud(ctx, b.size * k)
    else drawBloom(ctx, b.size * k)
    ctx.restore()
  }
}

/** Spring the bush back upright and let each flower nod a little behind it. */
export function stepPlant(p: Plant, dt: number, t: number) {
  const acc = -16 * p.bend - 3.4 * p.bendV
  p.bendV += acc * dt
  p.bend += p.bendV * dt
  p.bend = Math.max(-70, Math.min(70, p.bend))
  for (const b of p.blooms) {
    // flowers lag the stem: the stem's motion pushes them the other way
    const nacc = -38 * b.nod - 5 * b.nv - acc * 0.0012 + Math.sin(t * 1.1 + b.phase) * 0.08
    b.nv += nacc * dt
    b.nod += b.nv * dt
  }
}
