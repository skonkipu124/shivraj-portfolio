/** Fireflies for the night footer: slow, warm lights no bigger than its stars, that wander about and glow on and off. */

export type Firefly = {
  x: number
  y: number
  /** which way it is heading (radians), and how fast (px/s) */
  dir: number
  speed: number
  /** seconds from one glow to the next, and where in that cycle it is */
  every: number
  at: number
  size: number
  ph: number
}
/** Where a firefly may wander. */
export type Area = { x0: number; y0: number; x1: number; y1: number }

const rand = (a: number, b: number) => a + Math.random() * (b - a)

export function makeFirefly(area: Area, size: number): Firefly {
  return {
    x: rand(area.x0, area.x1),
    y: rand(area.y0, area.y1),
    dir: rand(0, 6.3),
    speed: rand(7, 15),
    every: rand(5, 8),
    at: rand(0, 8),
    size: size * rand(0.8, 1.2),
    ph: rand(0, 6.3),
  }
}

export function moveFirefly(f: Firefly, area: Area, t: number, dt: number) {
  f.at += dt
  // a wandering path that turns back toward its area once it strays outside
  f.dir += (Math.sin(t * 0.5 + f.ph) + Math.sin(t * 0.23 + f.ph * 3)) * 0.6 * dt
  const out = f.x < area.x0 || f.x > area.x1 || f.y < area.y0 || f.y > area.y1
  if (out) {
    const home = Math.atan2((area.y0 + area.y1) / 2 - f.y, (area.x0 + area.x1) / 2 - f.x)
    f.dir += Math.sin(home - f.dir) * 1.5 * dt
  }
  f.x += Math.cos(f.dir) * f.speed * dt
  f.y += (Math.sin(f.dir) * f.speed * 0.7 + Math.sin(t * 1.4 + f.ph) * 4) * dt
}

/** How brightly it glows now, 0 to 1: a soft rise, a slower fall, then dark for a while. */
export function glowOf(f: Firefly) {
  const u = (f.at % f.every) / f.every
  if (u > 0.62) return 0
  const v = u < 0.2 ? u / 0.2 : 1 - (u - 0.2) / 0.42
  return v * v * (3 - 2 * v)
}

/** The light, painted once and stamped. */
export function fireflySprite(px: number) {
  const c = document.createElement('canvas')
  c.width = c.height = Math.max(8, Math.round(px))
  const g = c.getContext('2d')!
  const m = c.width / 2
  const glow = g.createRadialGradient(m, m, 0, m, m, m)
  glow.addColorStop(0, 'rgba(255, 246, 214, 1)')
  glow.addColorStop(0.09, 'rgba(255, 226, 150, 0.95)')
  glow.addColorStop(0.2, 'rgba(250, 200, 100, 0.34)')
  glow.addColorStop(0.5, 'rgba(240, 180, 80, 0.1)')
  glow.addColorStop(1, 'rgba(240, 180, 80, 0)')
  g.fillStyle = glow
  g.fillRect(0, 0, c.width, c.height)
  return c
}
