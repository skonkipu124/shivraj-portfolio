import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { EASE } from '../../lib/motion'
import { H, W, paintDots } from './engine'
import { GREAT_STARS, LINES, SOLID_SPARKLES, SPARKLES, STARS } from './sky'

/**
 * Capricorn, the sea-goat, as a pen-and-ink stipple drawing for the dark-mode footer.
 *
 * About 33,000 dots in the site's starlight colour make up the goat, its mane, the scaled tail and fin, the crag and
 * the curling waves (see drawing.ts). They are worked out once, in a worker, when the footer comes near, then painted
 * onto a <canvas>. The constellation, great stars and sparkles are crisp SVG on top. When the footer scrolls into
 * view the drawing fades in, the constellation traces itself star by star, and the stars keep a slow twinkle.
 */

const STARLIGHT: [number, number, number] = [226, 232, 255]

/** The worker that builds the dots: its own file on the site, fetched only when needed (inlined in the single-file preview). */
const startWorker = () =>
  import.meta.env.MODE === 'preview'
    ? import('./capricorn.worker?worker&inline').then((m) => new m.default())
    : import('./capricorn.worker?worker').then((m) => new m.default())

async function buildInWorker() {
  const worker = await startWorker()
  try {
    return await new Promise<Float32Array>((resolve, reject) => {
      worker.onmessage = (e: MessageEvent<Float32Array>) => resolve(e.data)
      worker.onerror = reject
      worker.postMessage(0)
    })
  } finally {
    worker.terminate()
  }
}

let pending: Promise<Float32Array> | null = null
/** The drawing's dots (x, y, radius, alpha), built once per page load. */
function loadDots() {
  if (!pending) {
    pending = buildInWorker()
    // if the build fails, it can be tried again the next time the footer comes near
    pending.catch(() => {
      pending = null
    })
  }
  return pending
}

/** An eight-point star: four long rays and four short ones, all fine-pointed. */
function burst(x: number, y: number, long: number, short: number, waist: number) {
  let d = ''
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4 - Math.PI / 2
    const b = a + Math.PI / 8
    const r = k % 2 ? short : long
    d += `${k ? 'L' : 'M'}${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}`
    d += `L${(x + Math.cos(b) * waist).toFixed(1)} ${(y + Math.sin(b) * waist).toFixed(1)}`
  }
  return d + 'Z'
}

/** A four-point sparkle with softly curved sides. */
function sparkle(x: number, y: number, s: number, tall = 1) {
  const w = s * 0.16
  const t = s * tall
  return `M${x} ${y - t}Q${x + w} ${y - w} ${x + s} ${y}Q${x + w} ${y + w} ${x} ${y + t}Q${x - w} ${y + w} ${x - s} ${y}Q${x - w} ${y - w} ${x} ${y - t}Z`
}

export default function CapricornArt({ className = '' }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // start building the dots well before the footer arrives; play the entrance once it is really on screen
  const near = useInView(wrapRef, { once: true, margin: '900px 0px' })
  const shown = useInView(wrapRef, { once: true, margin: '-40px' })
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!near) return
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    let dots: Float32Array | null = null
    let cancelled = false
    const paint = () => {
      if (!dots) return
      const { width, height } = wrap.getBoundingClientRect()
      if (!width || !height) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      paintDots(canvas.getContext('2d')!, dots, canvas.width / W, STARLIGHT)
      setReady(true)
    }
    const ro = new ResizeObserver(paint)
    loadDots()
      .then((d) => {
        if (cancelled) return
        dots = d
        paint()
        ro.observe(wrap)
      })
      .catch(() => {
        // the drawing is decoration: if it cannot be built, the footer simply goes without it
      })
    return () => {
      cancelled = true
      ro.disconnect()
    }
  }, [near])

  const on = shown && ready
  return (
    <div ref={wrapRef} className={`aspect-[2/3] ${className}`} aria-hidden>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full transition-[opacity,filter] duration-[1800ms] ease-out"
        style={{ opacity: on ? 1 : 0, filter: on ? 'blur(0)' : 'blur(3px)' }}
      />
      <motion.svg
        viewBox={`0 0 ${W} ${H}`}
        className="absolute inset-0 h-full w-full overflow-visible"
        initial="hidden"
        animate={on ? 'shown' : 'hidden'}
      >
        <defs>
          <radialGradient id="capricorn-glow">
            <stop offset="0%" stopColor="rgb(var(--c-teal))" stopOpacity="0.55" />
            <stop offset="100%" stopColor="rgb(var(--c-teal))" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* the great stars on the vertical axis, with their long thin rays */}
        {GREAT_STARS.map((g, i) => (
          <motion.g
            key={`g${i}`}
            variants={{ hidden: { opacity: 0 }, shown: { opacity: 1 } }}
            transition={{ duration: 1.2, delay: 0.4 + i * 0.3 }}
          >
            <line x1={g.x} y1={g.y - g.up} x2={g.x} y2={g.y + g.down} stroke="#E2E8FF" strokeWidth={1.6} strokeOpacity={0.8} />
            <line x1={g.x - g.s * 1.25} y1={g.y} x2={g.x + g.s * 1.25} y2={g.y} stroke="#E2E8FF" strokeWidth={1.4} strokeOpacity={0.7} />
            <path d={burst(g.x, g.y, g.s, g.s * 0.42, g.s * 0.1)} fill="#F4F6FF" className="birthstar-twinkle" style={{ animationDelay: `${i * 1.3}s`, animationDuration: '5.5s' }} />
            <circle cx={g.x} cy={g.y} r={g.s * 0.14} fill="#FFFFFF" />
          </motion.g>
        ))}

        {SPARKLES.map((s, i) => (
          <motion.path
            key={`s${i}`}
            d={sparkle(s.x, s.y, s.s, s.tall)}
            fill="#F4F6FF"
            className="birthstar-twinkle"
            style={{ animationDelay: `${i * 0.9}s`, animationDuration: `${4 + (i % 3)}s` }}
            variants={{ hidden: { opacity: 0 }, shown: { opacity: 0.9 } }}
            transition={{ duration: 1, delay: 0.6 + i * 0.12 }}
          />
        ))}
        {SOLID_SPARKLES.map((s, i) => (
          <motion.path
            key={`p${i}`}
            d={sparkle(s.x, s.y, s.s)}
            fill="#E2E8FF"
            variants={{ hidden: { opacity: 0 }, shown: { opacity: 0.85 } }}
            transition={{ duration: 1, delay: 0.9 + i * 0.15 }}
          />
        ))}

        {LINES.map(([a, b], i) => (
          <motion.line
            key={`${a}-${b}`}
            x1={STARS[a].x}
            y1={STARS[a].y}
            x2={STARS[b].x}
            y2={STARS[b].y}
            stroke="rgb(var(--c-teal))"
            strokeWidth={2}
            strokeLinecap="round"
            strokeOpacity={0.8}
            variants={{ hidden: { pathLength: 0, opacity: 0 }, shown: { pathLength: 1, opacity: 1 } }}
            transition={{ duration: 0.7, ease: EASE, delay: 1.4 + i * 0.22 }}
          />
        ))}

        {STARS.map((s, i) => (
          <motion.g
            key={`c${i}`}
            variants={{ hidden: { opacity: 0, scale: 0.3 }, shown: { opacity: 1, scale: 1 } }}
            transition={{ duration: 0.6, ease: EASE, delay: 1.2 + i * 0.2 }}
            style={{ transformOrigin: `${s.x}px ${s.y}px`, transformBox: 'view-box' }}
          >
            <circle
              cx={s.x}
              cy={s.y}
              r={34 * s.s}
              fill="url(#capricorn-glow)"
              className="birthstar-twinkle"
              style={{ animationDelay: `${i * 0.7}s`, animationDuration: `${3.4 + (i % 4) * 0.6}s` }}
            />
            <path d={burst(s.x, s.y, 24 * s.s, 11 * s.s, 2.6 * s.s)} fill="#F4F6FF" />
            <circle cx={s.x} cy={s.y} r={3.6 * s.s} fill="#FFFFFF" />
          </motion.g>
        ))}
      </motion.svg>
    </div>
  )
}
