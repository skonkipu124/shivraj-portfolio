import { useRef, type CSSProperties } from 'react'
import { useInView } from 'framer-motion'
import { CAP_H, CAP_LINES, CAP_STARS, CAP_STROKES, CAP_W } from '../data/capricorn'

/**
 * Capricorn, the sea-goat, as a glowing line drawing for the dark-mode footer, traced line for line from the
 * reference artwork (see data/capricorn.ts): curling horns, a mane of curls, the fan fin, the coiled fish tail
 * and the constellation over it. When it scrolls into view each line draws itself in, outward from the head,
 * then the stars appear and the constellation links up. The stars' halos keep a slow twinkle.
 *
 * The draw-in is plain CSS (stroke-dashoffset on paths with pathLength=1), so 130-odd strokes stay cheap.
 */

type Vars = CSSProperties & { '--delay'?: string; '--dur'?: string }

const N = CAP_STROKES.length
/** each stroke's start and length of draw, by its place in the head-to-tail order and its length */
const timing = CAP_STROKES.map(([, len], i): Vars => ({
  '--delay': `${((i / N) * 1.5).toFixed(2)}s`,
  '--dur': `${(0.55 + Math.min(1.1, len / 260)).toFixed(2)}s`,
}))

function starPath(x: number, y: number, r: number, ri: number, rot: number) {
  let d = ''
  for (let k = 0; k < 10; k++) {
    const a = (rot * Math.PI) / 180 + (k * Math.PI) / 5
    const rr = k % 2 ? ri : r
    d += `${k ? 'L' : 'M'}${(x + Math.cos(a) * rr).toFixed(1)} ${(y + Math.sin(a) * rr).toFixed(1)}`
  }
  return d + 'Z'
}

export default function CapricornLine({ className = '' }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null)
  const on = useInView(ref, { once: true, margin: '-40px' })

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${CAP_W} ${CAP_H}`}
      className={`cap-art overflow-visible ${on ? 'is-on' : ''} ${className}`}
      aria-hidden
    >
      <defs>
        <filter id="cap-glow" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="cap-halo">
          <stop offset="0%" stopColor="#DCE8FF" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#7AA2FF" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* soft halos behind the stars, as in the reference */}
      {CAP_STARS.map((s, i) => (
        <g key={`h${i}`} className="cap-fade" style={{ '--delay': `${1.6 + i * 0.12}s` } as Vars}>
          <circle
            cx={s.x}
            cy={s.y}
            r={s.r * 3.4}
            fill="url(#cap-halo)"
            className="birthstar-twinkle"
            style={{ animationDelay: `${i * 0.7}s`, animationDuration: `${3.4 + (i % 4) * 0.6}s` }}
          />
        </g>
      ))}

      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* the sea-goat: a cyan line with a soft glow, and a pale core on top */}
        <g stroke="#79DAF5" strokeWidth={6} filter="url(#cap-glow)">
          {CAP_STROKES.map(([d], i) => (
            <path key={i} d={d} pathLength={1} className="cap-line" style={timing[i]} />
          ))}
        </g>
        <g stroke="#EFFBFF" strokeWidth={2.4}>
          {CAP_STROKES.map(([d], i) => (
            <path key={i} d={d} pathLength={1} className="cap-line" style={timing[i]} />
          ))}
        </g>

        {/* the constellation links up once the drawing is in */}
        <g stroke="#F6F4EC" strokeWidth={3.6}>
          {CAP_LINES.map(([a, b], i) => (
            <line
              key={`${a}-${b}`}
              x1={CAP_STARS[a].x}
              y1={CAP_STARS[a].y}
              x2={CAP_STARS[b].x}
              y2={CAP_STARS[b].y}
              pathLength={1}
              className="cap-line"
              style={{ '--delay': `${2.1 + i * 0.14}s`, '--dur': '0.6s' } as Vars}
            />
          ))}
        </g>
      </g>

      {CAP_STARS.map((s, i) => (
        <path
          key={`s${i}`}
          d={starPath(s.x, s.y, s.r, s.ri, s.rot)}
          fill="#FFFDF4"
          stroke="#FFFDF4"
          strokeWidth={2.5}
          strokeLinejoin="round"
          className="cap-fade cap-pop"
          style={{ '--delay': `${1.9 + i * 0.12}s`, transformOrigin: `${s.x}px ${s.y}px` } as Vars}
        />
      ))}
    </svg>
  )
}
