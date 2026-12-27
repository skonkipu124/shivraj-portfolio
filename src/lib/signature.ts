/**
 * Shiv's signature, traced from the inked original. Each stroke is a pen path in writing order: "x y radius" points
 * joined by a smooth curve (Catmull-Rom), so the line keeps the thick and thin of the brush. `ms` is how long the
 * stroke takes and `lift` how long the pen is off the paper after it.
 */
const STROKES = [
  {
    ms: 1500,
    lift: 90,
    points: `287.9 141.8 6.5, 304.6 129.9 6.5, 326.7 102.8 6.6, 341.6 75.3 5.8, 348.4 47.4 5.8, 341.2 27 4.9,
    324.2 17.2 4.8, 301.2 16.4 6.1, 266 26.7 7.6, 226 48.6 8.5, 189.6 78.2 9.9, 165.3 110.3 11.5,
    157.2 141 11.9, 165.4 170.7 10.6, 189.7 199.8 9.6, 219.9 227.7 9.5, 247.1 259.7 10.3, 261.9 292.9 11.3,
    262.4 329.3 12.6, 242.9 369.6 12, 207 406.6 10.5, 162.2 435.7 9.5, 113.3 456.5 8.4, 62.5 466.8 6.9,
    27.6 461.1 4.6, 15.5 441.3 5.9, 27.4 413.1 5.2, 58.9 380.7 4.4, 109.7 344.4 3.9, 164.1 313.6 3.5,
    221.5 284.7 3.8, 280.4 255.5 3.9, 329.3 228.7 3.7, 369.8 203.3 4.6, 410.4 172 4.2, 449.3 134.6 3.8,
    481 93.1 4, 500.7 50.8 3.9, 500.6 28 4, 488.4 22 4.9, 466.3 34.9 6.5, 439.5 66.8 8.5, 414.3 106.7 9.7,
    389.6 156.6 10.8, 370.9 199.5 11.2, 354.5 240.9 11.6, 339.2 283 11.8, 326.1 325.9 13.2, 311.5 366.4 11.2,
    322.9 346.1 9.6, 336.4 326.2 7.4, 358.9 294.6 5.3, 389.1 255.9 5, 414.8 231.9 4.9, 431.6 223.7 6.2,
    439.7 233.4 9.7, 431.7 260.4 11.5, 417.7 291.4 11.4, 406.9 320.8 11.3, 403.4 343.5 10.4, 412.6 356.4 7.1,
    431.3 349.1 6.2, 460.2 318.8 4.5, 485.1 287.5 4.8, 504.2 258.7 4.9, 518.1 236.1 7, 527 224.2 10.6,
    515.5 249.7 11.2, 502.9 277.6 11.3, 492.9 307.7 10.7, 490.7 330.5 9.8, 501.3 341.3 6.5, 518.5 333.4 5.7,
    545.4 306.2 4.8, 570.2 273.1 3.6, 590.6 241.2 4.1, 600.8 222.8 7.2, 605.7 211.6 10.7, 599.7 248.9 12.2,
    594.7 293 11, 591.6 322.1 11.2, 594.8 336.2 10.1, 612.8 319.2 5.9, 636.2 286.8 4.8, 660 251.7 4.8,
    681.2 218 4.1, 695.5 187.3 4.5, 696.4 172.2 6.4, 686.1 176.3 6, 673.5 197.2 6.5, 673.5 220.5 8.1,
    681.7 238.9 5.3, 704.5 244 5.1, 739.9 238.3 5, 780 226.3 4.2, 821.2 214.7 3.7, 862 207.1 4,
    897.9 207.5 3.9, 919 217.4 3.1, 921.4 232.3 2.6, 913.7 243.9 1.0`,
  },
  {
    ms: 70,
    lift: 80,
    points: `552.2 164 9.6, 546.6 170.3 8.4, 544.1 180.4 4.6`,
  },
  {
    ms: 50,
    lift: 110,
    points: `687 325.5 10.9, 685.8 324.2 8.3`,
  },
  {
    ms: 400,
    lift: 0,
    points: `194.8 494.4 6.5, 221.5 478.5 6.6, 270 457.8 6.8, 324.1 439.2 6.1, 385.5 421.4 6.2, 446.5 407.8 5.5,
    506 397.2 5.1, 561.6 390.1 5, 618.8 385.5 4.6, 681.7 384.8 4.4, 733.6 389.9 4.3, 767.1 399.1 3.6,
    778.8 412.3 2, 769.9 422.2 3, 750.5 429.3 0.8`,
  },
]
export const SIGNATURE_SIZE = { width: 932, height: 506 }

/** How long the whole signature takes to write (ms). */
export const SIGNATURE_MS = STROKES.reduce((sum, s) => sum + s.ms + s.lift, 0)

/** Curve steps between two traced points. */
const STEPS = 12
const CHUNK = 4

type Dab = { x: number; y: number; r: number; at: number }

/** Points along one stroke, each with the time the pen gets there: slower through tight turns, as a hand is. */
function trace(points: string, start: number, ms: number): Dab[] {
  const p = points.split(',').map((t) => t.trim().split(' ').map(Number))
  const dabs: Dab[] = []
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [p[i - 1] ?? p[i], p[i], p[i + 1], p[i + 2] ?? p[i + 1]]
    for (let s = i ? 1 : 0; s <= STEPS; s++) {
      const u = s / STEPS
      const [x, y, r] = b.map(
        (_, k) =>
          b[k] + (u * (c[k] - a[k] + u * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + u * (3 * (b[k] - c[k]) + d[k] - a[k])))) / 2,
      )
      dabs.push({ x, y, r, at: 0 })
    }
  }
  let turned = 0
  for (let i = 1; i < dabs.length; i++) {
    const [o, q, n] = [dabs[i - 1], dabs[i], dabs[i + 1] ?? dabs[i]]
    const step = Math.hypot(q.x - o.x, q.y - o.y)
    const turn = Math.abs(Math.atan2((q.x - o.x) * (n.y - q.y) - (q.y - o.y) * (n.x - q.x), (q.x - o.x) * (n.x - q.x) + (q.y - o.y) * (n.y - q.y)))
    // a hand's speed follows the cube root of how wide the turn is
    turned += step * Math.cbrt(0.004 + Math.min(turn / (step || 1), 0.12))
    q.at = turned
  }
  // sets off and lands gently
  for (const q of dabs) q.at = start + ms * unease(q.at / turned)
  return dabs
}

/** The time (0 to 1) at which an ease-in-out move has covered this share of the way. */
const unease = (share: number) => 0.6 * share + (0.4 * Math.acos(1 - 2 * Math.min(share, 1))) / Math.PI

/** Every stroke's points, worked out the first time the signature is shown. */
let traced: Dab[][] | undefined
function strokes() {
  if (traced) return traced
  let start = 0
  return (traced = STROKES.map(({ points, ms, lift }) => {
    const dabs = trace(points, start, ms)
    start += ms + lift
    return dabs
  }))
}

/** Draws the signature as it stands `ms` after the pen first touched down, in the context's own fill color. */
export function drawSignature(ctx: CanvasRenderingContext2D, ms: number) {
  for (const dabs of strokes()) {
    if (ms < dabs[0].at) break
    let last = dabs[0]
    ctx.beginPath()
    dot(ctx, last)
    for (let i = 1; i < dabs.length; i++) {
      const next = dabs[i]
      const part = Math.min(1, (ms - last.at) / (next.at - last.at || 1))
      if (part <= 0) break
      const tip = {
        x: last.x + (next.x - last.x) * part,
        y: last.y + (next.y - last.y) * part,
        r: last.r + (next.r - last.r) * part,
        at: ms,
      }
      join(ctx, last, tip)
      dot(ctx, tip)
      last = next
      // Filled a few pieces at a time, each starting on the dot the last one ended with. One path of over a thousand
      // overlapping pieces leaves hairline gaps in Chrome.
      if (i % CHUNK === 0) {
        ctx.fill()
        ctx.beginPath()
        dot(ctx, last)
      }
    }
    ctx.fill()
  }
}

function dot(ctx: CanvasRenderingContext2D, { x, y, r }: Dab) {
  ctx.moveTo(x + r, y)
  ctx.arc(x, y, r, 0, Math.PI * 2)
}

/** The body of the line between two dots, wound the same way as the dots so that overlaps stay filled. */
function join(ctx: CanvasRenderingContext2D, a: Dab, b: Dab) {
  const length = Math.hypot(b.x - a.x, b.y - a.y)
  if (!length) return
  const [nx, ny] = [(b.y - a.y) / length, (a.x - b.x) / length]
  ctx.moveTo(a.x + nx * a.r, a.y + ny * a.r)
  ctx.lineTo(b.x + nx * b.r, b.y + ny * b.r)
  ctx.lineTo(b.x - nx * b.r, b.y - ny * b.r)
  ctx.lineTo(a.x - nx * a.r, a.y - ny * a.r)
  ctx.closePath()
}
