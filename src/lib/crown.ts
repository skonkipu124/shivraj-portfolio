/** The leaves of the footer's trees and bushes, which the wind sways and the pointer pushes but never tears off. */

/** A leaf on a tree: where it grows, and a springy offset that the wind and the pointer push around. */
export type Twig = {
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
export type Crown = {
  cx: number
  cy: number
  rx: number
  ry: number
  twigs: Twig[]
  /** how close it stands, 1 (in front) to 0 (far away): leaves further off react less and over a shorter reach */
  near: number
}
/** The pointer, its speed in px/s, and how far from it leaves feel it. */
export type Push = { x: number; y: number; vx: number; vy: number; active: boolean; reach: number }

const K = 150
const C = 11

/** Moves the leaves on by `dt`. `sway` is the wind in css px; `lean` is how the tree is sheared about its `foot`. */
export function stirCrown(crown: Crown, dt: number, t: number, sway: number, push: Push, lean = 0, foot = 0) {
  const { near } = crown
  const R = push.reach * (0.4 + 0.6 * near)
  const strength = 1.5 * K * R * near
  const close = push.active && Math.abs(push.x - crown.cx) < crown.rx + R && Math.abs(push.y - crown.cy) < crown.ry + R
  for (const tw of crown.twigs) {
    const gx = Math.sin(t * 3.1 + tw.ph) * sway * near
    const gy = Math.cos(t * 2.3 + tw.ph * 1.3) * sway * near * 0.5
    let fx = 0
    let fy = 0
    if (close) {
      const dx = tw.x + lean * (tw.y - foot) + tw.ox - push.x
      const dy = tw.y + tw.oy - push.y
      const d = Math.hypot(dx, dy)
      if (d < R) {
        const f = 1 - d / R
        const nx = d > 0.5 ? dx / d : Math.cos(tw.ph)
        const ny = d > 0.5 ? dy / d : Math.sin(tw.ph)
        fx = nx * strength * f * f + push.vx * 3 * f * near
        fy = ny * strength * f * f + push.vy * 3 * f * near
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
