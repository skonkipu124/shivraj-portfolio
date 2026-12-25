/** Leaf shapes and garden palette shared by the drifting leaves and the footer's trees. */

export type Shape = 'oval' | 'birch' | 'petal'
// muted sage greens, and lavender for the petals, that sit quietly on the pale background
export const LEAF_COLORS = ['112, 150, 118', '142, 172, 134', '92, 134, 110', '164, 180, 134']
export const PETAL_COLORS = ['158, 138, 204', '184, 166, 220', '206, 150, 186']

export function leafPath(ctx: CanvasRenderingContext2D, shape: Shape, s: number) {
  ctx.beginPath()
  if (shape === 'petal') {
    // a small rounded petal, narrow where it was attached
    ctx.moveTo(0, 0.6 * s)
    ctx.bezierCurveTo(0.5 * s, 0.1 * s, 0.42 * s, -0.6 * s, 0, -0.55 * s)
    ctx.bezierCurveTo(-0.42 * s, -0.6 * s, -0.5 * s, 0.1 * s, 0, 0.6 * s)
    return
  }
  // pointed oval (sage/willow) or rounder birch-like leaf
  const wd = shape === 'oval' ? 0.42 : 0.62
  ctx.moveTo(0, -s)
  ctx.bezierCurveTo(wd * s, -0.55 * s, wd * s, 0.45 * s, 0, 0.8 * s)
  ctx.bezierCurveTo(-wd * s, 0.45 * s, -wd * s, -0.55 * s, 0, -s)
}
