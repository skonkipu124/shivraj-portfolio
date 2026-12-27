import { useEffect, useRef } from 'react'
import { COLORS, leafPath, type Shape } from '../lib/leaves'
import { motionNow, isPaused, onPauseChange } from '../lib/pause'

/**
 * Light-mode counterpart to the night sky: a handful of autumn leaves drifting down the page.
 * Each leaf sways side to side as it falls, slowly turns, and tumbles (flips over) like a real
 * leaf catching the air. Kept sparse and soft so it stays in the background.
 *
 * One fixed <canvas> behind everything. Runs at ~30fps, stops while the tab is hidden or motion is paused (lib/pause.ts),
 * and draws a still scatter of leaves when the user prefers reduced motion.
 */

type Leaf = {
  x: number
  y: number
  size: number
  shape: Shape
  color: string
  alpha: number
  /** fall speed, px/s */
  vy: number
  /** side-to-side sway: amplitude (px), speed (rad/s), phase */
  swayA: number
  swayF: number
  swayP: number
  /** slow turn of the leaf in its own plane */
  rot: number
  spin: number
  /** tumble: how fast it flips over (rad/s) */
  flipF: number
  flipP: number
}

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)]

function drawLeaf(ctx: CanvasRenderingContext2D, l: Leaf, t: number, still: boolean) {
  const sway = still ? 0 : Math.sin(t * l.swayF + l.swayP) * l.swayA
  // tumble: squash one axis so the leaf looks like it turns over in 3D
  const flip = still ? Math.cos(l.flipP) : Math.cos(t * l.flipF + l.flipP)
  const rot = l.rot + (still ? 0 : l.spin * t) + sway * 0.006
  ctx.save()
  ctx.translate(l.x + sway, l.y)
  ctx.rotate(rot)
  ctx.scale(0.35 + 0.65 * Math.abs(flip), 1)
  // the underside reads a touch paler as it flips
  const a = l.alpha * (flip < 0 ? 0.8 : 1)
  ctx.fillStyle = `rgba(${l.color}, ${a})`
  leafPath(ctx, l.shape, l.size)
  ctx.fill()
  // midrib and stem
  ctx.strokeStyle = `rgba(120, 70, 35, ${a * 0.55})`
  ctx.lineWidth = 0.7
  ctx.beginPath()
  ctx.moveTo(0, -l.size * 0.8)
  ctx.lineTo(0, l.size * (l.shape === 'maple' ? 0.85 : 1.05))
  ctx.stroke()
  ctx.restore()
}

export default function LeafField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let leaves: Leaf[] = []

    const make = (y: number): Leaf => {
      const shape: Shape = Math.random() < 0.4 ? 'maple' : Math.random() < 0.5 ? 'oval' : 'birch'
      const small = w < 640
      return {
        x: rand(0, w),
        y,
        size: (shape === 'maple' ? rand(11, 16) : rand(9, 13)) * (small ? 0.85 : 1),
        shape,
        color: pick(COLORS),
        alpha: rand(0.32, 0.5),
        vy: rand(22, 42),
        swayA: rand(18, 50),
        swayF: rand(0.5, 1.1),
        swayP: rand(0, 6.3),
        rot: rand(0, 6.3),
        spin: rand(-0.35, 0.35),
        flipF: rand(0.6, 1.4),
        flipP: rand(0, 6.3),
      }
    }

    const seed = () => {
      // just a few: ~1 leaf per 110k px², so a laptop gets ~10 and a phone ~5
      const count = Math.min(12, Math.max(5, Math.round((w * h) / 110000)))
      leaves = Array.from({ length: count }, () => make(rand(-20, h)))
    }

    const draw = (now: number) => {
      const t = now / 1000
      ctx.clearRect(0, 0, w, h)
      for (const l of leaves) drawLeaf(ctx, l, t, reduce)
    }

    const resize = () => {
      // same approach as the star field: size to the large viewport (100lvh) so the iOS
      // toolbar sliding in and out doesn't resize (and clear) the canvas while scrolling
      const nw = window.innerWidth
      const nh = canvas.clientHeight || window.innerHeight
      if (nw === w && nh === h) return
      // phones: 1.5x looks the same for shapes this small and soft, with about half the pixels to fill
      const dpr = Math.min(window.devicePixelRatio || 1, nw < 640 ? 1.5 : 2)
      const reseed = Math.abs(nw - w) > 40 || Math.abs(nh - h) > 160 || !leaves.length
      w = nw
      h = nh
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (reseed) seed()
      draw(motionNow())
    }

    resize()
    window.addEventListener('resize', resize)

    if (reduce) {
      return () => window.removeEventListener('resize', resize)
    }

    let raf = 0
    let last = motionNow()
    let lastDraw = 0
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop)
      const now = motionNow(ms)
      if (now - lastDraw < 33) return
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      lastDraw = now
      for (let i = 0; i < leaves.length; i++) {
        const l = leaves[i]
        l.y += l.vy * dt
        // once it drifts past the bottom, a fresh leaf starts just above the top
        if (l.y > h + 30) leaves[i] = make(rand(-40, -15))
      }
      draw(now)
    }

    const start = () => {
      cancelAnimationFrame(raf)
      if (document.hidden || isPaused()) return
      last = motionNow()
      raf = requestAnimationFrame(loop)
    }
    document.addEventListener('visibilitychange', start)
    const offPause = onPauseChange(start)
    start()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', start)
      offPause()
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      data-backdrop="light" // ThemeSky shows these same leaves while the page changes theme
      className="pointer-events-none fixed left-0 top-0 -z-10 h-screen w-full"
      style={{ height: '100lvh', transform: 'translateZ(0)' }}
      aria-hidden
    />
  )
}
