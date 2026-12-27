/** Leaf shapes and autumn palette shared by the drifting leaves and the footer's fallen leaves. */

export type Shape = 'oval' | 'maple' | 'birch'
// muted autumn tones that sit quietly on the pale background
export const COLORS = ['196, 112, 52', '210, 146, 58', '170, 74, 46', '186, 132, 70', '150, 96, 48', '204, 88, 60']

/** What a leaf is drawn with: a canvas, or leafD below. */
type Pen = Pick<CanvasRenderingContext2D, 'beginPath' | 'moveTo' | 'lineTo' | 'bezierCurveTo' | 'closePath'>

export function leafPath(ctx: Pen, shape: Shape, s: number) {
  ctx.beginPath()
  if (shape === 'maple') {
    // simplified five-lobed maple leaf, stem at the bottom
    const pts: [number, number][] = [
      [0, -1], [0.18, -0.55], [0.42, -0.7], [0.36, -0.28], [0.85, -0.38], [0.62, -0.05],
      [0.78, 0.2], [0.3, 0.2], [0.1, 0.55], [-0.1, 0.55], [-0.3, 0.2], [-0.78, 0.2],
      [-0.62, -0.05], [-0.85, -0.38], [-0.36, -0.28], [-0.42, -0.7], [-0.18, -0.55],
    ]
    ctx.moveTo(pts[0][0] * s, pts[0][1] * s)
    for (const [x, y] of pts.slice(1)) ctx.lineTo(x * s, y * s)
    ctx.closePath()
  } else {
    // pointed oval (willow/beech) or rounder birch-like leaf
    const wd = shape === 'oval' ? 0.42 : 0.62
    ctx.moveTo(0, -s)
    ctx.bezierCurveTo(wd * s, -0.55 * s, wd * s, 0.45 * s, 0, 0.8 * s)
    ctx.bezierCurveTo(-wd * s, 0.45 * s, -wd * s, -0.55 * s, 0, -s)
  }
}

/** The same leaf as the `d` of an SVG path. */
export function leafD(shape: Shape, s: number) {
  const out: string[] = []
  const add = (command: string) => (...n: number[]) => void out.push(command + n.map((v) => +v.toFixed(2)).join(' '))
  leafPath({ beginPath: () => {}, moveTo: add('M'), lineTo: add('L'), bezierCurveTo: add('C'), closePath: add('Z') }, shape, s)
  return out.join('')
}
