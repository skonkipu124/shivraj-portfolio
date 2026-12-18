/**
 * A small stipple (dot-shading) engine for the footer's Capricorn drawing.
 *
 * Everything is drawn the way a pen-and-ink stipple artist works: contours and hair are rows of dots
 * laid along curves, and shading is built from scattered dots whose density follows a tone map.
 * The drawing is authored in a fixed 1024 × 1536 space ("units") and turned into a flat list of dots
 * (x, y, radius, alpha) once; `paintDots` then renders that list at any size.
 */

export type Pt = [number, number]
/** A point a smooth curve passes through. A third value of 1 marks a sharp corner. */
export type Ctrl = readonly [number, number] | readonly [number, number, 1]

export const W = 1024
export const H = 1536

// ── Random numbers ──────────────────────────────────────────────────────────

/** Seeded random numbers in [0, 1), so the dot pattern is the same on every visit. */
export function rng(seed: number) {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ── Curves ──────────────────────────────────────────────────────────────────

const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1])

/** Samples one cubic Bézier into `out` (skipping its first point). */
function cubic(out: Pt[], p0: Pt, c1: Pt, c2: Pt, p1: Pt, step: number) {
  const n = Math.max(2, Math.ceil((dist(p0, c1) + dist(c1, c2) + dist(c2, p1)) / step))
  for (let i = 1; i <= n; i++) {
    const t = i / n
    const u = 1 - t
    const a = u * u * u
    const b = 3 * u * u * t
    const c = 3 * u * t * t
    const d = t * t * t
    out.push([a * p0[0] + b * c1[0] + c * c2[0] + d * p1[0], a * p0[1] + b * c1[1] + c * c2[1] + d * p1[1]])
  }
}

/** Centripetal Catmull–Rom through `pts` (no corners), as a polyline. */
function crRun(pts: Pt[], closed: boolean, step: number): Pt[] {
  const n = pts.length
  if (n < 2) return pts.slice()
  const get = (i: number): Pt => {
    if (closed) return pts[((i % n) + n) % n]
    if (i < 0) return [2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1]]
    if (i >= n) return [2 * pts[n - 1][0] - pts[n - 2][0], 2 * pts[n - 1][1] - pts[n - 2][1]]
    return pts[i]
  }
  const out: Pt[] = [pts[0]]
  const segs = closed ? n : n - 1
  for (let i = 0; i < segs; i++) {
    const p0 = get(i - 1)
    const p1 = get(i)
    const p2 = get(i + 1)
    const p3 = get(i + 2)
    const t01 = Math.max(Math.sqrt(dist(p0, p1)), 1e-4)
    const t12 = Math.max(Math.sqrt(dist(p1, p2)), 1e-4)
    const t23 = Math.max(Math.sqrt(dist(p2, p3)), 1e-4)
    const m1x = ((p1[0] - p0[0]) / t01 - (p2[0] - p0[0]) / (t01 + t12) + (p2[0] - p1[0]) / t12) * t12
    const m1y = ((p1[1] - p0[1]) / t01 - (p2[1] - p0[1]) / (t01 + t12) + (p2[1] - p1[1]) / t12) * t12
    const m2x = ((p2[0] - p1[0]) / t12 - (p3[0] - p1[0]) / (t12 + t23) + (p3[0] - p2[0]) / t23) * t12
    const m2y = ((p2[1] - p1[1]) / t12 - (p3[1] - p1[1]) / (t12 + t23) + (p3[1] - p2[1]) / t23) * t12
    cubic(out, p1, [p1[0] + m1x / 3, p1[1] + m1y / 3], [p2[0] - m2x / 3, p2[1] - m2y / 3], p2, step)
  }
  return out
}

/**
 * A smooth curve through the given points (centripetal Catmull–Rom), returned as a polyline.
 * Points marked as corners split the curve, so it turns sharply there (a horn tip, a hoof).
 */
export function curve(ctrl: readonly Ctrl[], closed = false, step = 1.5): Pt[] {
  const pts = ctrl.map((c) => [c[0], c[1]] as Pt)
  const corners = ctrl.map((c, i) => (c.length > 2 && c[2] === 1 ? i : -1)).filter((i) => i >= 0)
  if (!corners.length) return crRun(pts, closed, step)
  // rotate a closed curve so it starts at a corner, then run corner to corner
  let order = pts.map((_, i) => i)
  if (closed) {
    const k = corners[0]
    order = [...pts.keys()].map((i) => (i + k) % pts.length)
    order.push(k)
  }
  const isCorner = new Set(corners)
  const out: Pt[] = []
  let run: Pt[] = []
  order.forEach((idx, j) => {
    run.push(pts[idx])
    if ((isCorner.has(idx) && run.length > 1) || j === order.length - 1) {
      const seg = crRun(run, false, step)
      out.push(...(out.length ? seg.slice(1) : seg))
      run = [pts[idx]]
    }
  })
  return out
}

/** Total length of a polyline. */
export function length(poly: Pt[]) {
  let l = 0
  for (let i = 1; i < poly.length; i++) l += dist(poly[i - 1], poly[i])
  return l
}

/**
 * Walks a polyline at even spacing: returns points with their unit tangent and how far along (0..1) they are.
 * `gap` may be a function so spacing can vary along the line.
 */
export function walk(poly: Pt[], gap: number | ((t: number) => number), offset = 0) {
  const out: { x: number; y: number; tx: number; ty: number; t: number }[] = []
  const total = length(poly)
  if (total === 0) return out
  const g = typeof gap === 'number' ? () => gap : gap
  let target = offset
  let acc = 0
  for (let i = 1; i < poly.length && target <= total; i++) {
    const a = poly[i - 1]
    const b = poly[i]
    const l = dist(a, b)
    if (l === 0) continue
    while (target <= acc + l) {
      const f = (target - acc) / l
      out.push({ x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, tx: (b[0] - a[0]) / l, ty: (b[1] - a[1]) / l, t: target / total })
      target += Math.max(0.2, g(target / total))
    }
    acc += l
  }
  return out
}

/** Resamples a polyline to `n` evenly spaced points. */
export function evenly(poly: Pt[], n: number): Pt[] {
  const total = length(poly)
  const pts = walk(poly, total / Math.max(1, n - 1) - 1e-6).map((p) => [p.x, p.y] as Pt)
  while (pts.length < n) pts.push(poly[poly.length - 1])
  return pts.slice(0, n)
}

/** Point and unit normal at fraction t (0..1) along a polyline, for building things that follow a curve. */
export function frameAt(poly: Pt[], t: number) {
  const total = length(poly)
  const target = Math.min(Math.max(t, 0), 1) * total
  let acc = 0
  for (let i = 1; i < poly.length; i++) {
    const a = poly[i - 1]
    const b = poly[i]
    const l = dist(a, b)
    if (acc + l >= target || i === poly.length - 1) {
      const f = l ? Math.min(1, (target - acc) / l) : 0
      const tx = l ? (b[0] - a[0]) / l : 1
      const ty = l ? (b[1] - a[1]) / l : 0
      return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, tx, ty, nx: -ty, ny: tx }
    }
    acc += l
  }
  return { x: poly[0][0], y: poly[0][1], tx: 1, ty: 0, nx: 0, ny: 1 }
}

/** Point-wise blend of two polylines (resampled to the same count): the strands between two edges of a lock. */
export function between(a: Pt[], b: Pt[], u: number, n = 48): Pt[] {
  const A = evenly(a, n)
  const B = evenly(b, n)
  return A.map((p, i) => [p[0] + (B[i][0] - p[0]) * u, p[1] + (B[i][1] - p[1]) * u] as Pt)
}

/** Moves every point of a polyline sideways by d(t) along its normal. */
export function shift(poly: Pt[], d: (t: number) => number): Pt[] {
  const total = length(poly)
  let acc = 0
  return poly.map((p, i) => {
    if (i) acc += dist(poly[i - 1], p)
    const a = poly[Math.max(0, i - 1)]
    const b = poly[Math.min(poly.length - 1, i + 1)]
    const l = dist(a, b) || 1
    const nx = -(b[1] - a[1]) / l
    const ny = (b[0] - a[0]) / l
    const k = d(total ? acc / total : 0)
    return [p[0] + nx * k, p[1] + ny * k] as Pt
  })
}

// ── Tone maps ───────────────────────────────────────────────────────────────

/**
 * A grayscale map over the drawing (one cell per `s` units). Values are "how much ink" (0..1+).
 * `box` loosely tracks which cells can hold ink, so blurs and merges only touch that area.
 */
export class Field {
  readonly w: number
  readonly h: number
  readonly v: Float32Array
  readonly s: number
  box: Box | null = null
  constructor(s: number) {
    this.s = s
    this.w = Math.ceil(W / s)
    this.h = Math.ceil(H / s)
    this.v = new Float32Array(this.w * this.h)
  }
  /** Marks cells [i0..i1] × [j0..j1] as possibly inked. */
  touch(i0: number, j0: number, i1: number, j1: number) {
    i0 = Math.max(0, Math.floor(i0))
    j0 = Math.max(0, Math.floor(j0))
    i1 = Math.min(this.w - 1, Math.ceil(i1))
    j1 = Math.min(this.h - 1, Math.ceil(j1))
    if (i1 < i0 || j1 < j0) return
    const b = this.box
    this.box = b ? [Math.min(b[0], i0), Math.min(b[1], j0), Math.max(b[2], i1), Math.max(b[3], j1)] : [i0, j0, i1, j1]
  }
  /** Bilinear sample at a point in drawing units. */
  at(x: number, y: number) {
    const fx = x / this.s - 0.5
    const fy = y / this.s - 0.5
    const x0 = Math.floor(fx)
    const y0 = Math.floor(fy)
    const b = this.box
    if (!b || x0 + 1 < b[0] || x0 > b[2] || y0 + 1 < b[1] || y0 > b[3]) return 0
    const ax = fx - x0
    const ay = fy - y0
    const { w, h, v } = this
    const g = (i: number, j: number) => (i < 0 || j < 0 || i >= w || j >= h ? 0 : v[j * w + i])
    return (g(x0, y0) * (1 - ax) + g(x0 + 1, y0) * ax) * (1 - ay) + (g(x0, y0 + 1) * (1 - ax) + g(x0 + 1, y0 + 1) * ax) * ay
  }
  clone() {
    const f = new Field(this.s)
    f.v.set(this.v)
    f.box = this.box && [...this.box]
    return f
  }
  /** Gaussian-like blur (three box passes), radius in units. Only touches the area that holds ink. */
  blur(r: number) {
    const rad = Math.max(1, Math.round(r / this.s))
    if (!this.box) return this
    const pad = rad * 3 + 2
    this.touch(this.box[0] - pad, this.box[1] - pad, this.box[2] + pad, this.box[3] + pad)
    const box = this.box!
    const tmp = new Float32Array(this.v.length)
    for (let pass = 0; pass < 3; pass++) {
      boxH(this.v, tmp, this.w, box, rad)
      boxV(tmp, this.v, this.w, box, rad)
    }
    return this
  }
  /** Copy of this map shifted by (dx, dy) units (cells moved in from outside read 0). */
  shifted(dx: number, dy: number) {
    const f = new Field(this.s)
    if (!this.box) return f
    const ox = Math.round(dx / this.s)
    const oy = Math.round(dy / this.s)
    const { w, h } = this
    const [bi0, bj0, bi1, bj1] = this.box
    for (let j = Math.max(0, bj0 - oy); j <= Math.min(h - 1, bj1 - oy); j++) {
      const sj = j + oy
      for (let i = Math.max(0, bi0 - ox); i <= Math.min(w - 1, bi1 - ox); i++) f.v[j * w + i] = this.v[sj * w + i + ox]
    }
    f.touch(bi0 - ox, bj0 - oy, bi1 - ox, bj1 - oy)
    return f
  }
  /** Raises every cell to at least the other map's value. */
  max(o: Field) {
    if (!o.box) return this
    const [i0, j0, i1, j1] = o.box
    for (let j = j0; j <= j1; j++) {
      const row = j * this.w
      for (let i = i0; i <= i1; i++) if (o.v[row + i] > this.v[row + i]) this.v[row + i] = o.v[row + i]
    }
    this.touch(i0, j0, i1, j1)
    return this
  }
  /** Adds a soft round dab (Gaussian with sigma `r`/2) of strength k. */
  dab(x: number, y: number, r: number, k: number) {
    const s = this.s
    const sig = Math.max(r / 2, s * 0.5)
    const i0 = Math.max(0, Math.floor((x - r * 1.6) / s))
    const i1 = Math.min(this.w - 1, Math.ceil((x + r * 1.6) / s))
    const j0 = Math.max(0, Math.floor((y - r * 1.6) / s))
    const j1 = Math.min(this.h - 1, Math.ceil((y + r * 1.6) / s))
    const inv = 1 / (2 * sig * sig)
    for (let j = j0; j <= j1; j++) {
      const cy = (j + 0.5) * s - y
      for (let i = i0; i <= i1; i++) {
        const cx = (i + 0.5) * s - x
        this.v[j * this.w + i] += k * Math.exp(-(cx * cx + cy * cy) * inv)
      }
    }
    this.touch(i0, j0, i1, j1)
  }
  /** A soft brush stroke along a polyline (width ~ r), strength k, optionally tapering by p(t). */
  stroke(poly: Pt[], r: number, k: number, p: (t: number) => number = () => 1) {
    for (const q of walk(poly, Math.max(this.s * 0.75, r / 3))) this.dab(q.x, q.y, r, k * p(q.t))
  }
}

type Box = [number, number, number, number]

function boxH(src: Float32Array, dst: Float32Array, w: number, [i0, j0, i1, j1]: Box, r: number) {
  const inv = 1 / (2 * r + 1)
  for (let j = j0; j <= j1; j++) {
    const row = j * w
    let acc = 0
    for (let i = i0 - r; i <= i0 + r; i++) acc += src[row + Math.min(i1, Math.max(i0, i))]
    for (let i = i0; i <= i1; i++) {
      dst[row + i] = acc * inv
      acc += src[row + Math.min(i1, i + r + 1)] - src[row + Math.max(i0, i - r)]
    }
  }
}
/** Vertical box pass, walking rows in order (a running sum per column) so memory is read sequentially. */
function boxV(src: Float32Array, dst: Float32Array, w: number, [i0, j0, i1, j1]: Box, r: number) {
  const inv = 1 / (2 * r + 1)
  const n = i1 - i0 + 1
  const acc = new Float32Array(n)
  for (let j = j0 - r; j <= j0 + r; j++) {
    const row = Math.min(j1, Math.max(j0, j)) * w + i0
    for (let k = 0; k < n; k++) acc[k] += src[row + k]
  }
  for (let j = j0; j <= j1; j++) {
    const out = j * w + i0
    const add = Math.min(j1, j + r + 1) * w + i0
    const sub = Math.max(j0, j - r) * w + i0
    for (let k = 0; k < n; k++) {
      dst[out + k] = acc[k] * inv
      acc[k] += src[add + k] - src[sub + k]
    }
  }
}

/**
 * Fills closed polylines into a coverage map (1 inside, 0 outside, soft at the edge), non-zero winding.
 * A plain scanline fill with 4 sub-rows per cell, so it needs no canvas and runs anywhere (even a worker).
 */
export function mask(shapes: Pt[][], s = 2): Field {
  const f = new Field(s)
  const SUB = 4
  // edges in cell units, bucketed by the rows they cross
  const buckets: number[][] = Array.from({ length: f.h }, () => [])
  const E: number[] = []
  for (const poly of shapes) {
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i]
      const b = poly[(i + 1) % poly.length]
      if (a[1] === b[1]) continue
      const up = a[1] < b[1]
      const [p, q] = up ? [a, b] : [b, a]
      const id = E.length / 5
      E.push(p[0] / s, p[1] / s, q[0] / s, q[1] / s, up ? 1 : -1)
      const r0 = Math.max(0, Math.floor(p[1] / s))
      const r1 = Math.min(f.h - 1, Math.floor(q[1] / s))
      for (let r = r0; r <= r1; r++) buckets[r].push(id)
    }
  }
  const xs: number[] = []
  const ws: number[] = []
  const order: number[] = []
  for (let j = 0; j < f.h; j++) {
    const bucket = buckets[j]
    if (bucket.length < 2) continue
    const row = j * f.w
    for (let k = 0; k < SUB; k++) {
      const y = j + (k + 0.5) / SUB
      xs.length = 0
      ws.length = 0
      for (const id of bucket) {
        const o = id * 5
        const y0 = E[o + 1]
        const y1 = E[o + 3]
        if (y < y0 || y >= y1) continue
        xs.push(E[o] + ((y - y0) / (y1 - y0)) * (E[o + 2] - E[o]))
        ws.push(E[o + 4])
      }
      if (xs.length < 2) continue
      order.length = 0
      for (let e = 0; e < xs.length; e++) order.push(e)
      order.sort((m, n) => xs[m] - xs[n])
      let wind = 0
      for (let e = 0; e < order.length - 1; e++) {
        wind += ws[order[e]]
        if (!wind) continue
        const xa = Math.max(0, xs[order[e]])
        const xb = Math.min(f.w, xs[order[e + 1]])
        if (xb <= xa) continue
        const ia = Math.floor(xa)
        const ib = Math.floor(xb)
        if (ia === ib) {
          f.v[row + ia] += (xb - xa) / SUB
          continue
        }
        f.v[row + ia] += (ia + 1 - xa) / SUB
        for (let i = ia + 1; i < ib; i++) f.v[row + i] += 1 / SUB
        if (ib < f.w) f.v[row + ib] += (xb - ib) / SUB
      }
    }
  }
  for (let i = 0; i < f.v.length; i++) if (f.v[i] > 1) f.v[i] = 1
  for (const poly of shapes) for (const [x, y] of poly) f.touch(x / s - 1, y / s - 1, x / s + 1, y / s + 1)
  return f
}

/**
 * Shading for a filled shape, lit from the upper left:
 * `rim` darkens a band along every edge (the contour reads as a soft dotted line),
 * `shade` darkens the side turned away from the light, fading toward the middle.
 */
export function shading(m: Field, o: { rim?: number; rimW?: number; shade?: number; depth?: number; lx?: number; ly?: number; base?: number }) {
  const { rim = 0.4, rimW = 6, shade = 0.6, depth = 18, lx = -0.62, ly = -0.78, base = 0.1 } = o
  const near = m.clone().blur(rimW)
  const far = m.clone().blur(depth * 0.8).shifted(-lx * depth, -ly * depth)
  const f = new Field(m.s)
  if (!m.box) return f
  const [i0, j0, i1, j1] = m.box
  for (let j = j0; j <= j1; j++) {
    for (let i = i0 + j * f.w, e = i1 + j * f.w; i <= e; i++) {
      const inside = m.v[i]
      if (!inside) continue
      const edge = Math.max(0, Math.min(1, (1 - near.v[i]) * 2.2))
      const away = Math.max(0, Math.min(1, (1 - far.v[i]) * 1.6))
      f.v[i] = inside * (base + rim * edge + shade * away * away)
    }
  }
  f.box = [...m.box]
  return f
}

// ── Dots ────────────────────────────────────────────────────────────────────

/** The growing list of dots: x, y, radius, alpha (all in drawing units). */
export class Ink {
  private d: number[] = []
  /** Areas where dots are dropped (shapes standing in front of what is being drawn). */
  hide: Field | Field[] | null = null
  rand: () => number
  constructor(rand: () => number) {
    this.rand = rand
  }
  dot(x: number, y: number, r: number, a: number) {
    if (a <= 0.01 || r <= 0.05) return
    const h = this.hide
    if (h) {
      if (Array.isArray(h)) {
        for (const f of h) if (f.at(x, y) > 0.5) return
      } else if (h.at(x, y) > 0.5) return
    }
    this.d.push(x, y, r, Math.min(1, a))
  }
  get count() {
    return this.d.length / 4
  }
  done() {
    return new Float32Array(this.d)
  }

  /**
   * A dotted pen line along a polyline.
   * gap: spacing between dots; r: dot radius; a: opacity; jit: wobble off the line;
   * taper: fraction of the length over which each end thins out; press(t): extra pressure along the line.
   */
  line(
    poly: Pt[],
    o: { gap?: number; r?: number; a?: number; jit?: number; taper?: number | [number, number]; vary?: number; press?: (t: number) => number; keep?: (x: number, y: number) => boolean },
  ) {
    const { gap = 2.6, r = 0.95, a = 0.85, jit = 0.25, vary = 0.18, press } = o
    const [t0, t1] = Array.isArray(o.taper) ? o.taper : [o.taper ?? 0, o.taper ?? 0]
    const rand = this.rand
    for (const p of walk(poly, () => gap * (0.82 + rand() * 0.36), rand() * gap)) {
      let k = 1
      if (t0 > 0 && p.t < t0) k = Math.min(k, p.t / t0)
      if (t1 > 0 && p.t > 1 - t1) k = Math.min(k, (1 - p.t) / t1)
      if (press) k *= press(p.t)
      if (k <= 0.02) continue
      if (rand() > 0.35 + 0.65 * Math.min(1, k * 1.4)) continue
      const x = p.x + (rand() - 0.5) * 2 * jit
      const y = p.y + (rand() - 0.5) * 2 * jit
      if (o.keep && !o.keep(x, y)) continue
      this.dot(x, y, r * (1 - vary + rand() * vary * 2) * (0.55 + 0.45 * Math.min(1, k)), a * (0.6 + 0.4 * Math.min(1, k)))
    }
  }

  /**
   * Scattered stipple following a tone map: a jittered grid where each cell gets a dot when the tone
   * beats that cell's threshold (an even, low-discrepancy pattern, so dots spread out like a hand stipple).
   */
  stipple(
    tone: (x: number, y: number) => number,
    box: [number, number, number, number],
    o: { cell?: number; r?: [number, number]; a?: [number, number]; max?: number; keep?: (x: number, y: number) => boolean },
  ) {
    const { cell = 2.4, r = [0.7, 1.15], a = [0.55, 0.95], max = 0.62 } = o
    const rand = this.rand
    const [x0, y0, x1, y1] = box
    const ni = Math.ceil((x1 - x0) / cell)
    const nj = Math.ceil((y1 - y0) / cell)
    for (let j = 0; j < nj; j++) {
      for (let i = 0; i < ni; i++) {
        const x = x0 + (i + 0.5 + (rand() - 0.5) * 0.9) * cell
        const y = y0 + (j + 0.5 + (rand() - 0.5) * 0.9) * cell
        const t = tone(x, y)
        if (t <= 0.005) continue
        // R2 low-discrepancy threshold per cell, with a little noise so no lattice shows
        const gi = Math.floor(x / cell)
        const gj = Math.floor(y / cell)
        const th = ((0.5 + gi * 0.7548776662466927 + gj * 0.5698402909980532) % 1) * 0.8 + rand() * 0.2
        if (Math.min(1, t) * max <= th) continue
        if (o.keep && !o.keep(x, y)) continue
        const k = Math.min(1, t)
        this.dot(x, y, r[0] + (r[1] - r[0]) * k * (0.7 + rand() * 0.6), a[0] + (a[1] - a[0]) * k)
      }
    }
  }
}

/**
 * Renders dots into a canvas at `k` device pixels per unit: each dot is an anti-aliased disc,
 * blended "over" the ones beneath it in a single colour. Much faster than one canvas arc per dot.
 */
export function paintDots(ctx: CanvasRenderingContext2D, dots: Float32Array, k: number, rgb: [number, number, number], minR = 0.55) {
  const { width: w, height: h } = ctx.canvas
  const A = new Float32Array(w * h)
  for (let n = 0; n < dots.length; n += 4) {
    const cx = dots[n] * k
    const cy = dots[n + 1] * k
    const rr = dots[n + 2] * k
    const r = Math.max(rr, minR)
    // a dot drawn larger than it is gets fainter, so small sizes keep the same tone
    const a = dots[n + 3] * Math.min(1, (rr * rr) / (r * r)) * (r < 0.75 ? 0.85 : 1)
    const i0 = Math.max(0, Math.floor(cx - r - 0.5))
    const i1 = Math.min(w - 1, Math.ceil(cx + r + 0.5))
    const j0 = Math.max(0, Math.floor(cy - r - 0.5))
    const j1 = Math.min(h - 1, Math.ceil(cy + r + 0.5))
    for (let j = j0; j <= j1; j++) {
      const dy = j + 0.5 - cy
      for (let i = i0; i <= i1; i++) {
        const dx = i + 0.5 - cx
        const cov = r + 0.5 - Math.sqrt(dx * dx + dy * dy)
        if (cov <= 0) continue
        const v = a * (cov > 1 ? 1 : cov)
        const idx = j * w + i
        A[idx] += v * (1 - A[idx])
      }
    }
  }
  const img = ctx.createImageData(w, h)
  const px = img.data
  for (let i = 0; i < A.length; i++) {
    if (!A[i]) continue
    const o = i * 4
    px[o] = rgb[0]
    px[o + 1] = rgb[1]
    px[o + 2] = rgb[2]
    px[o + 3] = Math.round(A[i] * 255)
  }
  ctx.putImageData(img, 0, 0)
}
