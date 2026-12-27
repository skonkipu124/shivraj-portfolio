/**
 * Shiv's signature, redrawn over his own as if with a dip pen: hairlines going up, fuller strokes coming down, and ends
 * that run out to a point. Each stroke is a pen path in writing order: "x y radius" points joined by a smooth curve
 * (Catmull-Rom). `ms` is how long the stroke takes and `lift` how long the pen is off the paper after it.
 */
const STROKES = [
  {
    ms: 1000,
    lift: 60,
    points: `389 199.5 0.8, 413.5 182.1 2.5, 435.4 164.8 2.9, 457.2 145.7 2.9, 476.6 126.8 2.9, 494.5 106.7 2.9,
    510.4 86.1 2.9, 522.4 66.5 2.9, 529.9 49.1 2.9, 531.8 36.3 3, 529.7 27.6 3.1, 524.1 20.6 3.3,
    514.1 16.2 3.8, 500.2 15.4 4.6, 479.5 18.5 5.6, 456.4 25.2 6.3, 432.3 35 6.7, 407.2 47.3 7, 382.8 61.1 7.3,
    358.3 76.5 7.5, 334.5 93.2 7.7, 312.5 110.4 8, 292.1 128.1 8.3, 273.8 146.6 8.6, 259.3 164.4 9,
    248.7 182.5 9.2, 243 198.5 9.2, 241.9 212.4 9.2, 245.3 225.9 9.1, 254.1 240.4 8.8, 268.3 255.9 8.4,
    289.3 274.3 8.2, 308.7 291.7 8.5, 321.7 306.8 8.9, 330.3 322.6 9.1, 333.8 336.1 9.2, 332.9 351 9.2,
    327.6 367.1 9.2, 317.8 384.5 9, 303.9 401.5 8.5, 285.8 418.8 8.1, 265.4 434.9 7.7, 243 450 7.4,
    219.7 463.6 7.1, 194.7 476.2 6.8, 169.1 487.4 6.5, 143.7 496.6 6.1, 118.7 503.6 5.7, 94.1 508.2 5.2,
    71.2 509.7 4.5, 51.2 508 3.8, 35.9 503.8 3.3, 25 496.8 3, 18.6 487.9 2.9, 15.8 476.3 2.9, 17.6 463.5 2.9,
    24.4 447.9 2.9, 35.7 431.5 2.9, 51.5 414.7 2.9, 70.6 398.7 2.9, 92 383.9 2.9, 115.3 370.3 2.9,
    139.5 358.3 2.9, 166.1 346.7 3, 193.2 336.6 3.1, 221.8 327.3 3.3, 251.5 318.4 3.3, 281.4 310.3 3.4,
    313.3 301.9 3.4, 345.3 293.7 3.4, 375.2 285.6 3.3, 403.9 276.9 3.2, 430.3 267.6 3, 455.1 257 2.9,
    478.1 244.8 2.9, 501.8 230 2.9, 524.7 213.8 2.9, 546.5 196.3 2.9, 566.5 178.2 2.9, 585.3 158.7 2.9,
    601.2 139.5 2.9, 613.5 121.2 3.1, 618 110.2 3.6, 618 105.2 4, 615.1 101.4 4.5, 609.2 101.1 5.1,
    599.3 105.8 6.4, 582.5 118.5 7.8, 564.4 135.6 8.4, 544.7 157 8.6, 526.2 179.2 8.8, 507.1 203.7 8.9,
    487.9 229.3 8.9, 468.4 255.9 9, 450.3 281.1 9, 432.2 307.4 9.1, 414.4 334 9.1, 396.3 361.6 7.1,
    383.5 381.9 2.4, 381.6 385.5 2.1, 381.4 387.9 2, 383 386.9 2, 389.4 380.5 2.2, 409 360.5 2.8,
    429.5 341.4 2.9, 450.3 324.3 2.9, 470.9 310 3.9, 481.5 304.6 5.4, 487.4 304.2 6.3, 490.4 306.6 6.8,
    490.7 312.5 7.6, 485.5 327.6 8.7, 480.8 342.9 8, 481 349.9 7.2, 483.9 353.8 6.6, 489.7 355 5.7,
    500 351.5 4.3, 520.7 339.3 3, 541.9 324.2 2.9, 559.2 309.1 2.6, 566.7 301.1 2.2, 568.8 298.9 2.1,
    569.8 299.1 2, 568.3 301.7 2.1, 558.5 317.9 5, 550.9 333.1 7.3, 550 340 7.1, 551.9 344.6 6.6,
    557.3 346.8 5.9, 565 345.1 4.8, 582.6 335.6 3.2, 603.9 320.6 2.9, 624.8 303.7 2.9, 639.5 290 2.9,
    643.9 283.4 2.6, 645.2 280.7 2.5, 645.4 280.8 2.4, 644.6 283.7 2.2, 638.8 303.8 4.3, 631.4 332.9 8.8,
    626.6 355.4 7.9, 626.5 363.4 6.9, 628.3 366.9 6.3, 633 367.2 5.6, 639.5 362.6 4.5, 655.6 346.2 3,
    675.3 323.6 2.9, 696.7 298.5 2.9, 718.3 273.5 2.9, 739 250.4 2.9, 760.7 226.9 2.9, 782.9 203.8 2.9,
    804.8 181.9 2.9, 827.2 160.5 2.8, 848.7 141 2.1, 869 124.8 1.3, 893 108.5 0.8`,
  },
  {
    ms: 50,
    lift: 70,
    points: `601.5 247 1.2, 597.7 248.5 6.5, 594.3 250.6 7.8, 592.1 252.8 7.6, 589.7 256.1 6.2, 588.6 259 4.5,
    588 263 1.2`,
  },
  {
    ms: 320,
    lift: 0,
    points: `254 536 0.8, 276 520.4 2.3, 299.3 506.7 3.4, 325.9 492.8 4, 352.2 480.6 4.7, 380.7 468.5 5.3,
    410.4 456.6 5.3, 437.7 446.8 4.8, 466.4 437.9 4.2, 495.3 430 3.7, 522.6 423.8 3.7, 547.4 420.2 4.4,
    561.3 420 5.5, 566.9 422.1 5.9, 569.1 426.3 6.3, 567.1 431.9 6.6, 557.4 443.2 6.9, 538.7 461.4 6.7,
    533 468.3 6.2, 532.2 472.1 6, 534.5 473.7 5.7, 541.5 473.3 5.2, 564.5 466.7 4.3, 596 456.7 5,
    623.8 448.5 5.2, 652 441.7 4.8, 679.5 436.6 4.3, 705.3 433.6 4.2, 727.3 433.7 3.3, 751 437.5 0.8`,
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
