/**
 * Shiv's signature, traced from the inked original. Each stroke is a pen path in writing order: "x y radius" points
 * joined by a smooth curve (Catmull-Rom), so the line keeps the small changes in thickness of the pen. `ms` is how long the
 * stroke takes and `lift` how long the pen is off the paper after it.
 */
const STROKES = [
  {
    ms: 1600,
    lift: 90,
    points: `405.2 178.6 7.2, 396.2 187.3 7.8, 387.8 195.2 8.7, 399.7 189.6 7.9, 417.3 179.5 7.1, 444.6 157.2 6.8,
    474.5 129.6 6.7, 502.2 97.8 6.3, 524.5 65 6.3, 532.8 38.6 6.6, 525.8 20.7 6.1, 505.1 14.2 6.6,
    470.9 19.8 6.9, 426.4 37.3 7, 375.4 65.3 7.3, 325.5 99.6 7.3, 281.8 137.5 7.8, 252.2 173.1 7.6,
    240.3 206.9 7.2, 249 236 7.2, 272.3 260.3 7, 298.9 282.2 7.2, 322.3 305 7.6, 335.7 339.1 7.7,
    323.8 377.6 7.9, 292.7 413.4 8, 248.3 447.1 7.7, 193.2 477.3 7.7, 133.6 500.2 7.2, 75.2 510.7 6.9,
    32.9 503.6 6.8, 15.2 479.1 6.7, 24.4 445.2 6.8, 56.3 409.5 6.5, 105.5 375.3 6.2, 168.7 345.4 5.8,
    239.7 321.7 5.7, 310.7 302.6 5.6, 382.1 283.8 5.6, 446.2 261.6 5.5, 495.4 234.6 5.9, 544.9 198.2 5.3,
    585.3 159.4 5.5, 612.4 124.6 5.3, 619.8 105.2 5.6, 612.6 98.9 5.4, 588.5 112.4 6.1, 554.4 145.7 6.4,
    519.8 187 6.7, 482.4 236.7 7.4, 447.1 285.5 7, 411.8 337.9 8.1, 377.9 391.4 7.7, 400.8 368.3 6.8,
    427.9 342.3 6.4, 458.1 317.9 6, 484 302.5 6.7, 492.9 307.5 6.9, 483 333.7 7.3, 479.4 352.4 7,
    492.4 355.8 7, 519 340.8 5.8, 544.6 323 6.5, 560 308.7 6.1, 573.3 293.6 7.2, 559 316.7 6.2,
    548.8 336.9 7.6, 553.6 348.6 7, 575.1 341 6.5, 604.8 320.3 5, 632.6 297.6 5.3, 643 286.8 7.6,
    647.2 275 7.6, 638.7 303.5 8.7, 631 333.8 8, 625.5 358.6 8.2, 628.9 370.9 9.3, 649.1 353.9 7.9,
    679.5 318.6 7.2, 719.5 272.1 6.2, 759.7 227.9 6.2, 804 182.5 5.7, 850.7 138.8 5.6, 875.9 119.4 6.2,
    890.4 111.2 6.3, 886.3 120.2 4.9, 878.4 132.4 3.5`,
  },
  {
    ms: 60,
    lift: 110,
    points: `601.3 246.9 5.6, 592.8 250.5 7.9, 588.7 255.3 6.0`,
  },
  {
    ms: 450,
    lift: 0,
    points: `267.2 533.6 5, 256.1 535 6.4, 267.7 524.9 6.5, 294.4 509.1 6.4, 334.3 488.5 6.2, 379.9 468.7 6.2,
    430.1 449.2 6.2, 479.9 433.9 6, 525.4 422.8 5.9, 559.5 419 6.2, 571.9 424.3 7, 561.5 439.9 7,
    541.6 457.9 7.6, 528.4 473.9 9.1, 544.1 473.3 7.7, 580.4 461.6 7.1, 629.1 446.8 6.9, 677.6 436.6 6.3,
    714.9 432.3 5.9, 738 433.3 5.5, 742.9 438.7 6.4, 737.5 443.5 2.5`,
  },
]
export const SIGNATURE_SIZE = { width: 907, height: 550 }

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
