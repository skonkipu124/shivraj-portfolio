import { useEffect, useRef } from 'react'
import { useTheme } from '../lib/theme'
import { motionNow, isPaused, onPauseChange } from '../lib/pause'

/**
 * Quiet page-wide night sky: a sparse scatter of stars that twinkle unevenly like real
 * starlight, and every few seconds a single thin falling star streaks across at its own angle and fades out.
 *
 * One fixed <canvas> behind everything. Runs at ~30fps, stops while the tab is hidden or motion is paused (lib/pause.ts),
 * and draws a still sky (no twinkle, no falling stars) when the user prefers reduced motion.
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
type Meteor = { x: number; y: number; dx: number; dy: number; len: number; v: number; age: number; life: number; warm: boolean }

const PALETTE = {
  dark: { star: '226, 232, 255', head: '255, 255, 255', tail: '214, 222, 255', warm: '236, 200, 140', starMax: 1, meteorMax: 0.85 },
  light: { star: '71, 85, 125', head: '60, 76, 130', tail: '110, 128, 180', warm: '170, 130, 70', starMax: 0.45, meteorMax: 0.4 },
}

const rand = (a: number, b: number) => a + Math.random() * (b - a)

export default function StarField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { theme } = useTheme()
  const themeRef = useRef(theme)
  const redrawRef = useRef<() => void>(() => {})

  useEffect(() => {
    themeRef.current = theme
    redrawRef.current()
  }, [theme])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let stars: Star[] = []
    const meteors: Meteor[] = []
    let nextMeteor = motionNow() + rand(1500, 4000)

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
          glintAt: motionNow() / 1000 + rand(1, 14),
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
      if (reseed) seed()
      draw(motionNow())
    }

    const spawn = () => {
      const len = rand(80, 190)
      // like a real night sky: each one streaks at its own angle, down-left or down-right,
      // anywhere from a shallow glide (15°) to a steep drop (75°)
      const angle = (rand(15, 75) * Math.PI) / 180
      const dir = Math.random() < 0.5 ? -1 : 1
      const dx = Math.cos(angle) * dir
      const dy = Math.sin(angle)
      meteors.push({
        // start on the side it travels away from so it crosses open sky
        x: dir > 0 ? rand(w * 0.02, w * 0.7) : rand(w * 0.3, w * 0.98),
        y: rand(h * 0.02, h * 0.55),
        dx,
        dy,
        len,
        v: rand(320, 520), // px per second
        age: 0,
        life: rand(0.9, 1.5),
        warm: Math.random() < 0.35,
      })
    }

    const draw = (now: number) => {
      const p = PALETTE[themeRef.current]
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
        const alpha = Math.max(0.05, Math.min(1, a)) * p.starMax
        ctx.fillStyle = `rgba(${p.star}, ${alpha})`
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fill()
        if (s.r > 1.05 && themeRef.current === 'dark') {
          // faint halo on the brighter stars only
          ctx.fillStyle = `rgba(${p.star}, ${alpha * 0.12})`
          ctx.beginPath()
          ctx.arc(s.x, s.y, s.r * 3.2, 0, Math.PI * 2)
          ctx.fill()
        }
        if (glint > 0.2 && s.r > 1.05) {
          // tiny four-point glint on the brighter stars at the peak of a flare
          const g = (glint - 0.2) / 0.8
          const arm = s.r * (3 + 4 * g)
          ctx.strokeStyle = `rgba(${p.star}, ${g * 0.55 * p.starMax})`
          ctx.lineWidth = 0.7
          ctx.beginPath()
          ctx.moveTo(s.x - arm, s.y)
          ctx.lineTo(s.x + arm, s.y)
          ctx.moveTo(s.x, s.y - arm)
          ctx.lineTo(s.x, s.y + arm)
          ctx.stroke()
        }
      }

      for (const m of meteors) {
        const k = m.age / m.life
        // ease in quickly, fade out slowly
        const fade = k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85
        const alpha = Math.max(0, fade) * p.meteorMax
        const travel = m.v * m.age
        const headX = m.x + m.dx * travel
        const headY = m.y + m.dy * travel
        // tail grows in over the first moments so it doesn't pop in at full length
        const tail = Math.min(m.len, travel + 10)
        const tailX = headX - m.dx * tail
        const tailY = headY - m.dy * tail
        const g = ctx.createLinearGradient(tailX, tailY, headX, headY)
        g.addColorStop(0, `rgba(${m.warm ? p.warm : p.tail}, 0)`)
        g.addColorStop(0.75, `rgba(${m.warm ? p.warm : p.tail}, ${alpha * 0.45})`)
        g.addColorStop(1, `rgba(${p.head}, ${alpha})`)
        ctx.strokeStyle = g
        ctx.lineWidth = 1.4
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(tailX, tailY)
        ctx.lineTo(headX, headY)
        ctx.stroke()
      }
    }

    redrawRef.current = () => draw(motionNow())
    resize()
    window.addEventListener('resize', resize)

    if (reduce) {
      return () => {
        window.removeEventListener('resize', resize)
        redrawRef.current = () => {}
      }
    }

    let raf = 0
    let last = motionNow()
    let lastDraw = 0
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop)
      const now = motionNow(ms)
      if (now - lastDraw < 33) return // ~30fps is plenty for slow twinkles
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      lastDraw = now

      if (now > nextMeteor) {
        spawn()
        // occasionally a second one follows close behind, otherwise a calm 2.5–6s gap
        nextMeteor = now + (Math.random() < 0.2 ? rand(400, 900) : rand(2500, 6000))
      }
      for (let i = meteors.length - 1; i >= 0; i--) {
        meteors[i].age += dt
        if (meteors[i].age >= meteors[i].life) meteors.splice(i, 1)
      }
      draw(now)
    }

    const start = () => {
      cancelAnimationFrame(raf)
      if (document.hidden || isPaused()) return
      last = motionNow()
      nextMeteor = last + rand(1500, 4000)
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
      redrawRef.current = () => {}
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      data-backdrop="dark" // ThemeSky shows these same stars while the page changes theme
      className="pointer-events-none fixed left-0 top-0 -z-10 h-screen w-full"
      // large-viewport height, so the canvas never changes size as the iOS toolbar hides and
      // shows; translateZ keeps it on its own layer so scrolling doesn't repaint it
      style={{ height: '100lvh', transform: 'translateZ(0)' }}
      aria-hidden
    />
  )
}
