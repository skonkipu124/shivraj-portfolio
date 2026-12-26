/**
 * How far each peek is open, from 0 (closed) to 1 (fills the circle). Every change starts from where things already
 * are, speed included, so moving quickly between skills bends the motion instead of restarting it.
 */
export type Lens = { open: number; speed: number }

/** How quickly a lens follows its target. Critically damped, so it eases in and out and never overshoots. */
const OPENING = 4.8
const CLOSING = 5.4
const REST = 0.004

/**
 * Moves every lens on by `dt` seconds. `stack` lists the lenses from bottom to top and is updated in place.
 * The active one opens. Lenses above it close to reveal it; lenses below it keep playing until it covers them.
 * With nothing active they all close. Returns whether anything is still moving.
 */
export function stepLenses(lenses: Lens[], stack: number[], active: number | null, dt: number) {
  if (active !== null && lenses[active].open === 0) {
    stack.splice(stack.indexOf(active), 1)
    stack.push(active)
  }
  const at = active === null ? -1 : stack.indexOf(active)
  let moving = false
  stack.forEach((id, i) => {
    const lens = lenses[id]
    if (i < at) return
    const target = i === at ? 1 : 0
    const w = target ? OPENING : CLOSING
    // exact solution of the spring for this step, so the result does not depend on the frame rate
    const gap = lens.open - target
    const push = lens.speed + w * gap
    const fade = Math.exp(-w * dt)
    lens.open = target + (gap + push * dt) * fade
    lens.speed = (lens.speed - w * push * dt) * fade
    if (Math.abs(lens.open - target) < REST && Math.abs(lens.speed) < REST * 8) {
      lens.open = target
      lens.speed = 0
    } else moving = true
    lens.open = Math.min(1, Math.max(0, lens.open))
  })
  // once the active peek fills the circle, whatever is behind it can stop
  if (active !== null && lenses[active].open === 1) {
    for (const id of stack.slice(0, at)) lenses[id] = { open: 0, speed: 0 }
  }
  return moving
}
