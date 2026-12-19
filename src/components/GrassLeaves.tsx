import { useEffect, useRef } from 'react'
import { COLORS, leafPath, type Shape } from '../lib/leaves'
import { drawPlant, makePlant, place, plantBox, ROSE, stepPlant, type Plant } from '../lib/rose'

/**
 * Light-mode footer: a strip of grass along the bottom with fallen autumn leaves resting on it.
 * Sweeping the pointer (or a finger) through the leaves kicks them up; they flutter back down and
 * settle again, and the grass bends away from the pointer. A click or tap near the grass sends
 * a small puff of leaves into the air. On wide screens a climbing rose grows on the right; brushing
 * past it makes it sway (and a quick sweep shakes loose a petal or two).
 *
 * One <canvas> pinned to the bottom of the footer. It only animates while the footer is on screen
 * and the tab is visible, and draws a still scene when the user prefers reduced motion.
 */

type Blade = { x: number; h: number; lean: number; color: string; phase: number; front: boolean; bend: number }
type Leaf = {
  x: number
  y: number
  /** resting depth in the grass */
  ry: number
  vx: number
  vy: number
  rot: number
  vr: number
  /** tumble phase while airborne; settles to lying flat */
  flip: number
  vflip: number
  size: number
  shape: Shape
  color: string
  alpha: number
  sway: number
  petal?: boolean
}

const GRASS = ['118, 150, 84', '96, 134, 72', '140, 166, 96', '124, 158, 104', '108, 140, 80']
const GRAVITY = 520
const MAX_FALL = 95 // leaves drift down slowly rather than drop
const LIE = 0.5 // how flat a resting leaf looks (seen at a shallow angle)

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)]

export default function GrassLeaves({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let blades: Blade[] = []
    let leaves: Leaf[] = []
    let plant: Plant | null = null
    // rose position: rooted just outside the content column on the right, arching left
    let baseX = 0
    let baseY = 0
    let k = 1

    const restY = () => h - rand(8, 40)

    const seed = () => {
      const small = w < 640
      blades = []
      const gap = small ? 4 : 3.2
      for (let x = -4; x < w + 4; x += gap * rand(0.6, 1.4)) {
        const front = Math.random() < 0.22
        blades.push({
          x,
          // tall grass that reaches up to just under the copyright line; most blades sit a bit lower
          h: front ? rand(18, small ? 38 : 48) : 30 + (small ? 62 : 84) * Math.random() ** 0.75,
          lean: rand(-5, 5),
          color: pick(GRASS),
          phase: rand(0, 6.3),
          front,
          bend: 0,
        })
      }
      const count = Math.round(Math.min(46, Math.max(14, w / (small ? 26 : 34))))
      if (w >= 1024) {
        const contentRight = (w + Math.min(w, 1120)) / 2 - 32
        k = w < 1280 ? 0.92 : 1.12
        baseX = Math.min(w - 66 * k, contentRight + 64 * k)
        baseY = h - 6
        plant = plant ?? makePlant()
      } else {
        plant = null
      }
      leaves = Array.from({ length: count }, () => {
        const shape: Shape = Math.random() < 0.4 ? 'maple' : Math.random() < 0.5 ? 'oval' : 'birch'
        const ry = restY()
        return {
          x: rand(8, w - 8),
          y: ry,
          ry,
          vx: 0,
          vy: 0,
          rot: rand(0, 6.3),
          vr: 0,
          flip: 0,
          vflip: 0,
          size: (shape === 'maple' ? rand(9, 13) : rand(7, 11)) * (small ? 0.9 : 1),
          shape,
          color: pick(COLORS),
          alpha: rand(0.7, 0.9),
          sway: rand(0, 6.3),
        }
      })
    }

    const drawBlade = (b: Blade, t: number, still: boolean) => {
      // taller blades sway further
      const wind = still ? 0 : Math.sin(t * 1.3 + b.phase + b.x * 0.012) * 2.2 * (b.h / 40)
      const tipX = b.x + b.lean + wind + b.bend
      // a bent blade gets a little shorter
      const tipY = h - b.h + Math.abs(b.bend) * 0.25
      const bw = (b.front ? 1.8 : 1.5) * Math.min(1.4, 0.8 + b.h / 120)
      ctx.fillStyle = `rgba(${b.color}, ${b.front ? 0.85 : 0.6})`
      ctx.beginPath()
      ctx.moveTo(b.x - bw, h)
      ctx.quadraticCurveTo(b.x - bw * 0.5, h - b.h * 0.55, tipX, tipY)
      ctx.quadraticCurveTo(b.x + bw * 0.5, h - b.h * 0.55, b.x + bw, h)
      ctx.closePath()
      ctx.fill()
    }

    const drawLeaf = (l: Leaf) => {
      const airborne = l.y < l.ry - 0.5
      // resting leaves lie flat (squashed); airborne ones tumble
      const squash = airborne ? 0.25 + 0.75 * Math.abs(Math.cos(l.flip)) : LIE
      const under = airborne && Math.cos(l.flip) < 0
      const a = l.alpha * (under ? 0.82 : 1)
      ctx.save()
      ctx.translate(l.x, l.y)
      ctx.scale(1, squash)
      ctx.rotate(l.rot)
      ctx.fillStyle = `rgba(${l.color}, ${a})`
      leafPath(ctx, l.shape, l.size)
      ctx.fill()
      if (l.petal) {
        ctx.restore()
        return
      }
      ctx.strokeStyle = `rgba(110, 62, 30, ${a * 0.5})`
      ctx.lineWidth = 0.8 / Math.max(squash, 0.5)
      ctx.beginPath()
      ctx.moveTo(0, -l.size * 0.8)
      ctx.lineTo(0, l.size * (l.shape === 'maple' ? 0.85 : 1.05))
      ctx.stroke()
      ctx.restore()
    }

    const draw = (t: number, still = false) => {
      ctx.clearRect(0, 0, w, h)
      // soft ground tint under the grass
      const g = ctx.createLinearGradient(0, h - 60, 0, h)
      g.addColorStop(0, 'rgba(140, 170, 100, 0)')
      g.addColorStop(1, 'rgba(140, 170, 100, 0.24)')
      ctx.fillStyle = g
      ctx.fillRect(0, h - 60, w, 60)
      for (const b of blades) if (!b.front) drawBlade(b, t, still)
      if (plant) drawPlant(ctx, plant, baseX, baseY, k, still ? 0 : breeze(t))
      // leaves deeper in the grass first, so nearer ones overlap them
      leaves.sort((a, b) => a.ry - b.ry)
      for (const l of leaves) drawLeaf(l)
      for (const b of blades) if (b.front) drawBlade(b, t, still)
    }

    const breeze = (t: number) => Math.sin(t * 0.8) * 3 + Math.sin(t * 1.9 + 1) * 1.2

    const dropPetal = () => {
      if (!plant) return
      const open = plant.blooms.filter((b) => !b.bud)
      const b = pick(open)
      const [x, y] = place(plant, baseX, baseY, k, b.at)
      const ry = restY()
      leaves.push({
        x: x + rand(-6, 6),
        y,
        ry,
        vx: rand(-40, 10),
        vy: -rand(10, 40),
        rot: rand(0, 6.3),
        vr: rand(-2, 2),
        flip: 0,
        vflip: rand(3, 7),
        size: rand(4.5, 6),
        shape: 'birch',
        color: Math.random() < 0.5 ? ROSE.mid : ROSE.light,
        alpha: 0.9,
        sway: rand(0, 6.3),
        petal: true,
      })
      // keep only the most recent petals on the ground
      const petals = leaves.filter((l) => l.petal)
      if (petals.length > 14) leaves.splice(leaves.indexOf(petals[0]), 1)
    }

    const resize = () => {
      const nw = canvas.clientWidth
      const nh = canvas.clientHeight
      if (!nw || !nh || (nw === w && nh === h)) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const reseed = Math.abs(nw - w) > 40 || !leaves.length
      w = nw
      h = nh
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (reseed) seed()
      draw(performance.now() / 1000, reduce)
    }

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()
    if (reduce) return () => ro.disconnect()

    // ---- pointer ----
    let px = -1e4
    let py = -1e4
    let pvx = 0
    let pvy = 0
    let pt = 0
    let moved = false

    const toLocal = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      return [e.clientX - r.left, e.clientY - r.top] as const
    }

    const onMove = (e: PointerEvent) => {
      const [x, y] = toLocal(e)
      const now = e.timeStamp || performance.now()
      const dt = (now - pt) / 1000
      if (pt && dt > 0 && dt < 0.2 && px > -1e3) {
        // smoothed pointer velocity
        pvx = pvx * 0.4 + ((x - px) / dt) * 0.6
        pvy = pvy * 0.4 + ((y - py) / dt) * 0.6
      } else {
        pvx = 0
        pvy = 0
      }
      px = x
      py = y
      pt = now
      moved = true
    }

    const onLeave = () => {
      px = -1e4
      py = -1e4
      pvx = 0
      pvy = 0
    }

    const onDown = (e: PointerEvent) => {
      const [x, y] = toLocal(e)
      if (plant) {
        const bx = plantBox(baseX, baseY, k)
        if (x > bx.x0 && x < bx.x1 && y > bx.y0 && y < bx.y1) {
          plant.bendV += (x < baseX - 60 * k ? -1 : 1) * 160
          dropPetal()
          if (Math.random() < 0.5) dropPetal()
          return
        }
      }
      if (y < h - 120 || y > h + 10 || x < 0 || x > w) return
      for (const l of leaves) {
        const dx = l.x - x
        const d = Math.abs(dx) + Math.abs(l.y - y) * 0.5
        if (d > 90) continue
        const f = 1 - d / 90
        l.vx += (dx / (Math.abs(dx) + 8)) * 160 * f + rand(-30, 30)
        l.vy -= (260 + rand(0, 140)) * f
        l.vr += rand(-6, 6) * f
        l.vflip = rand(4, 9) * (Math.random() < 0.5 ? -1 : 1)
      }
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    document.addEventListener('pointerleave', onLeave)

    const R = 54 // reach of the pointer

    const step = (dt: number, t: number) => {
      const speed = Math.hypot(pvx, pvy)
      const active = moved && speed > 40 && py > -40 && py < h + 20
      moved = false

      for (const l of leaves) {
        if (active) {
          const dx = l.x - px
          const dy = l.y - py
          const d = Math.hypot(dx, dy * 0.8)
          if (d < R) {
            const f = (1 - d / R) * Math.min(1, speed / 900)
            const nx = dx / (d || 1)
            l.vx += (pvx * 0.55 + nx * 140) * f
            l.vy -= (110 + Math.abs(pvx) * 0.18 + Math.max(0, -pvy) * 0.4) * f
            l.vr += (pvx / 900) * 5 * f + rand(-1.5, 1.5) * f
            if (Math.abs(l.vflip) < 2) l.vflip = rand(3, 8) * Math.sign(pvx || 1)
          }
        }

        const airborne = l.y < l.ry - 0.5 || l.vy < 0
        if (airborne) {
          l.vy = Math.min(l.vy + GRAVITY * dt, MAX_FALL)
          // flutter side to side on the way down
          l.vx += Math.sin(t * 3.2 + l.sway) * 70 * dt
          l.vx *= 1 - Math.min(1, 1.6 * dt)
          l.flip += l.vflip * dt
          l.vr *= 1 - Math.min(1, 0.8 * dt)
        } else {
          l.vx *= 1 - Math.min(1, 7 * dt)
          l.vr *= 1 - Math.min(1, 6 * dt)
          l.vflip = 0
          l.flip = 0
        }
        l.x += l.vx * dt
        l.y += l.vy * dt
        l.rot += l.vr * dt

        if (l.y >= l.ry && l.vy >= 0) {
          // landed: settle into the grass
          l.y = l.ry
          l.vy = 0
        }
        if (l.y < 12) {
          l.y = 12
          l.vy = Math.abs(l.vy) * 0.2
        }
        if (l.x < 6) {
          l.x = 6
          l.vx = Math.abs(l.vx) * 0.4
        } else if (l.x > w - 6) {
          l.x = w - 6
          l.vx = -Math.abs(l.vx) * 0.4
        }
      }

      if (plant) {
        if (active) {
          const bx = plantBox(baseX, baseY, k)
          if (px > bx.x0 && px < bx.x1 && py > bx.y0 && py < bx.y1) {
            plant.bendV += pvx * 0.1
            for (const b of plant.blooms) {
              const [x, y] = place(plant, baseX, baseY, k, b.at)
              if (Math.hypot(px - x, py - y) < 45 * k) b.nv += pvx * 0.0035
            }
            if (speed > 700 && Math.random() < 0.3) dropPetal()
          }
        }
        stepPlant(plant, dt, t)
      }

      // grass bends away from a nearby pointer and springs back
      const near = py > h - 130 && py < h + 20
      for (const b of blades) {
        let target = 0
        if (near) {
          const dx = b.x - px
          if (Math.abs(dx) < 64) target = Math.sign(dx || 1) * (1 - Math.abs(dx) / 64) * 18
        }
        b.bend += (target - b.bend) * Math.min(1, dt * (target ? 14 : 5))
      }
    }

    let raf = 0
    let last = 0
    let lastDraw = 0
    let visible = false
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (now - lastDraw < 30) return
      const dt = Math.min(0.05, (now - (last || now)) / 1000)
      last = now
      lastDraw = now
      step(dt, now / 1000)
      draw(now / 1000)
    }
    const start = () => {
      cancelAnimationFrame(raf)
      if (!visible || document.hidden) return
      last = 0
      raf = requestAnimationFrame(loop)
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      start()
    })
    io.observe(canvas)
    document.addEventListener('visibilitychange', start)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', start)
    }
  }, [])

  return <canvas ref={canvasRef} className={`pointer-events-none block w-full ${className}`} aria-hidden />
}
