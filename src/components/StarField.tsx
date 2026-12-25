import { useEffect, useRef } from 'react'
import { fireflySprite, glowOf, makeFirefly, moveFirefly, type Area, type Firefly } from '../lib/fireflies'
import { hasMargins } from '../lib/lanes'

/**
 * Quiet page-wide night sky: a sparse scatter of stars that twinkle unevenly like real
 * starlight, and a few slow fireflies that wander about and glow on and off. On case studies (`quiet`) the fireflies
 * keep to the margins beside the text; where there are no margins, on phones, there are fewer and they are fainter.
 *
 * One fixed <canvas> behind everything. Runs at ~30fps, pauses while the tab is hidden,
 * and draws a still sky (no twinkle, no fireflies) when the user prefers reduced motion.
 */

type Star = {
  x: number
  y: number
  r: number
  base: number
  amp: number
  /** three unrelated flicker speeds (rad/s) and phases, so no two stars pulse in step */
  f: [number, number, number]
  ph: [number, number, number]
  /** next moment (s) this star catches a brief sparkle, and how long it lasts */
  glintAt: number
  glintLen: number
}

const STAR = '222, 236, 246'
/** css px across a firefly's glow */
const FLY = 44

const rand = (a: number, b: number) => a + Math.random() * (b - a)

export default function StarField({ quiet }: { quiet: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let stars: Star[] = []
    let flies: { fly: Firefly; area: Area }[] = []
    let light: HTMLCanvasElement | null = null

    const seed = () => {
      // ~1 star per 28k px², so a laptop screen gets ~45 and a phone ~15 (never fewer than 14)
      const count = Math.max(14, Math.round((w * h) / 28000))
      stars = Array.from({ length: count }, () => {
        const bright = Math.random() < 0.18
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          r: bright ? rand(1.2, 1.8) : rand(0.6, 1.1),
          base: bright ? rand(0.65, 0.9) : rand(0.3, 0.6),
          amp: rand(0.25, 0.45),
          // slow drift + quicker shimmer + fast scintillation, like air turbulence on starlight
          f: [rand(0.3, 0.7), rand(1.8, 3.2), rand(5.5, 9.5)] as [number, number, number],
          ph: [rand(0, 6.3), rand(0, 6.3), rand(0, 6.3)] as [number, number, number],
          glintAt: performance.now() / 1000 + rand(1, 14),
          glintLen: rand(0.25, 0.45),
        }
      })
    }

    const resize = () => {
      // iOS Safari changes innerHeight while scrolling as the address bar slides away, and
      // resizing a canvas clears it, which flickered on every scroll. Size the sky to the
      // large viewport (100lvh in CSS) and only rebuild when that size really changes.
      const nw = window.innerWidth
      // the canvas's own CSS height (100lvh) stays fixed as the toolbar moves
      const nh = canvas.clientHeight || window.innerHeight
      if (nw === w && nh === h) return
      // phones: 1.5x looks the same for shapes this small and soft, with about half the pixels to fill
      const dpr = Math.min(window.devicePixelRatio || 1, nw < 640 ? 1.5 : 2)
      const reseed = Math.abs(nw - w) > 40 || Math.abs(nh - h) > 160 || !stars.length
      w = nw
      h = nh
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (reseed) {
        seed()
        if (!reduce) release(dpr)
      }
      draw(performance.now())
    }

    const release = (dpr: number) => {
      light = fireflySprite(FLY * dpr)
      const margins = quiet && hasMargins(w)
      const count = w < 640 ? (quiet ? 2 : 3) : quiet ? 4 : 6
      flies = Array.from({ length: count }, (_, i) => {
        const lane = (w - 1120) / 2 - 40
        const x0 = margins && i % 2 ? w - lane : 20
        const area: Area = { x0, x1: margins ? x0 + lane - 20 : w - 20, y0: h * 0.12, y1: h * 0.92 }
        return { fly: makeFirefly(area, 0.9), area }
      })
    }

    const draw = (now: number) => {
      const t = now / 1000
      ctx.clearRect(0, 0, w, h)

      for (const s of stars) {
        let a = s.base
        let glint = 0
        if (!reduce) {
          const n =
            0.5 * Math.sin(t * s.f[0] + s.ph[0]) +
            0.3 * Math.sin(t * s.f[1] + s.ph[1]) +
            0.2 * Math.sin(t * s.f[2] + s.ph[2])
          a += n * s.amp
          // every so often a star flares briefly, then settles back
          if (t > s.glintAt + s.glintLen) {
            s.glintAt = t + rand(5, 16)
            s.glintLen = rand(0.25, 0.45)
          } else if (t > s.glintAt) {
            glint = Math.sin(((t - s.glintAt) / s.glintLen) * Math.PI)
            a += glint * 0.45
          }
        }
        const alpha = Math.max(0.05, Math.min(1, a))
        ctx.fillStyle = `rgba(${STAR}, ${alpha})`
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fill()
        if (s.r > 1.05) {
          // faint halo on the brighter stars only
          ctx.fillStyle = `rgba(${STAR}, ${alpha * 0.12})`
          ctx.beginPath()
          ctx.arc(s.x, s.y, s.r * 3.2, 0, Math.PI * 2)
          ctx.fill()
        }
        if (glint > 0.2 && s.r > 1.05) {
          // tiny four-point glint on the brighter stars at the peak of a flare
          const g = (glint - 0.2) / 0.8
          const arm = s.r * (3 + 4 * g)
          ctx.strokeStyle = `rgba(${STAR}, ${g * 0.55})`
          ctx.lineWidth = 0.7
          ctx.beginPath()
          ctx.moveTo(s.x - arm, s.y)
          ctx.lineTo(s.x + arm, s.y)
          ctx.moveTo(s.x, s.y - arm)
          ctx.lineTo(s.x, s.y + arm)
          ctx.stroke()
        }
      }

      if (!light) return
      const strength = quiet && !hasMargins(w) ? 0.45 : 0.85
      for (const { fly } of flies) {
        const glow = glowOf(fly)
        if (glow < 0.02) continue
        const size = FLY * fly.size
        ctx.globalAlpha = glow * strength
        ctx.drawImage(light, fly.x - size / 2, fly.y - size / 2, size, size)
      }
      ctx.globalAlpha = 1
    }

    resize()
    window.addEventListener('resize', resize)

    if (reduce) {
      return () => window.removeEventListener('resize', resize)
    }

    let raf = 0
    let last = performance.now()
    let lastDraw = 0
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (now - lastDraw < 33) return // ~30fps is plenty for slow twinkles
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      lastDraw = now

      for (const { fly, area } of flies) moveFirefly(fly, area, now / 1000, dt)
      draw(now)
    }

    const onVisibility = () => {
      cancelAnimationFrame(raf)
      if (document.hidden) return
      last = performance.now()
      raf = requestAnimationFrame(loop)
    }
    document.addEventListener('visibilitychange', onVisibility)
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [quiet])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed left-0 top-0 -z-10 h-screen w-full"
      // large-viewport height, so the canvas never changes size as the iOS toolbar hides and
      // shows; translateZ keeps it on its own layer so scrolling doesn't repaint it
      style={{ height: '100lvh', transform: 'translateZ(0)' }}
      aria-hidden
    />
  )
}
