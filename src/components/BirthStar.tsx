import { motion } from 'framer-motion'
import { EASE } from '../lib/motion'

/**
 * Capricornus, the sea-goat: Shivraj's Sun sign (born 2 Jan 1997, Sun at about 282° tropical, in Capricorn).
 * The stars are plotted from their real J2000 positions.
 *
 * Used as a quiet footer background in dark mode: the faint outline of the sea-goat traces in first,
 * then the constellation lines, then the stars keep a slow, uneven twinkle.
 */

type Star = { id: string; ra: number; dec: number; mag: number }

// RA in hours, Dec in degrees (J2000)
const STARS: Star[] = [
  { id: 'alpha', ra: 20.3009, dec: -12.545, mag: 3.57 }, // Algedi
  { id: 'beta', ra: 20.3502, dec: -14.781, mag: 3.08 }, // Dabih
  { id: 'psi', ra: 20.7683, dec: -25.271, mag: 4.14 },
  { id: 'omega', ra: 20.8637, dec: -26.919, mag: 4.11 },
  { id: 'a24', ra: 21.1188, dec: -25.006, mag: 4.5 }, // 24 Cap
  { id: 'zeta', ra: 21.4445, dec: -22.411, mag: 3.74 },
  { id: 'delta', ra: 21.784, dec: -16.127, mag: 2.85 }, // Deneb Algedi, the tail
  { id: 'gamma', ra: 21.6682, dec: -16.662, mag: 3.67 }, // Nashira
  { id: 'iota', ra: 21.3708, dec: -16.834, mag: 4.28 },
  { id: 'theta', ra: 21.0991, dec: -17.233, mag: 4.07 },
]

// The usual stick figure: a loop from the horns (α, β) down the chest, along the belly to the tail (δ) and back along the spine.
const LINES: [string, string][] = [
  ['alpha', 'beta'],
  ['beta', 'psi'],
  ['psi', 'omega'],
  ['omega', 'a24'],
  ['a24', 'zeta'],
  ['zeta', 'delta'],
  ['delta', 'gamma'],
  ['gamma', 'iota'],
  ['iota', 'theta'],
  ['theta', 'beta'],
]

// Simple flat projection around the constellation's centre: east to the left, north up, as seen in the sky.
const RA0 = 21.04
const DEC0 = -19.7
const SCALE = 14
const CX = 200
const CY = 110
// The sea-goat's horns and tail fins reach a little past the stars.
const VIEW = '-10 -40 400 290'
const pos = Object.fromEntries(
  STARS.map((s) => {
    const x = CX - (s.ra - RA0) * 15 * Math.cos((DEC0 * Math.PI) / 180) * SCALE
    const y = CY - (s.dec - DEC0) * SCALE
    return [s.id, { x, y }]
  }),
) as Record<string, { x: number; y: number }>

// A few faint background stars so the shape sits in a patch of sky, not on a blank card. Fixed, so it never jumps.
const DUST = [
  [20, 140, 0.6], [372, 150, 0.8], [250, 20, 0.5], [12, -10, 0.7], [96, 230, 0.5], [160, 120, 0.6],
  [300, 240, 0.7], [60, 200, 0.5], [210, -20, 0.5], [110, 20, 0.4], [280, 100, 0.45], [380, 228, 0.5],
] as const

// The sea-goat: goat's head and curling horn at the right (α, β), folded front legs under the chest (ψ, ω),
// and a fish's body sweeping left into a finned tail at δ.
const FIGURE =
  'M 368 62 Q 352 50, 340 32 C 332 12, 318 -6, 296 -14 C 312 0, 318 18, 318 40 ' +
  'C 300 52, 240 56, 190 58 C 150 60, 110 58, 82 66 C 66 60, 52 48, 40 30 C 34 22, 22 18, 14 22 ' +
  'C 26 34, 30 44, 34 54 C 22 62, 12 72, 8 84 C 26 82, 40 80, 54 84 ' +
  'C 80 110, 100 150, 130 168 C 160 186, 200 200, 236 196 L 262 226 L 284 222 L 270 196 ' +
  'C 290 176, 300 150, 318 120 C 330 100, 348 82, 362 74 Q 372 68, 368 62 Z'

const radius = (mag: number) => 1.2 + (4.2 - mag) * 1.1

export default function BirthStar({ className = '' }: { className?: string }) {
  return (
    <div className={className} aria-hidden>
      <motion.svg
        viewBox={VIEW}
        className="h-full w-auto overflow-visible"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, margin: '-40px' }}
      >
        <defs>
          <radialGradient id="birthstar-halo">
            <stop offset="0%" stopColor="rgb(var(--c-teal))" stopOpacity="0.55" />
            <stop offset="100%" stopColor="rgb(var(--c-teal))" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g opacity={0.4}>
          {DUST.map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="#E2E8FF" className="birthstar-twinkle" style={{ animationDelay: `${(i * 0.83) % 5}s`, animationDuration: `${4 + (i % 4)}s` }} />
          ))}
        </g>

        <motion.path
          d={FIGURE}
          fill="none"
          stroke="rgb(var(--c-teal))"
          strokeWidth={1}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity={0.22}
          variants={{ hidden: { pathLength: 0, opacity: 0 }, shown: { pathLength: 1, opacity: 1 } }}
          transition={{ duration: 3.2, ease: 'easeInOut', delay: 0.2 }}
        />

        {LINES.map(([a, b], i) => (
          <motion.line
            key={`${a}-${b}`}
            x1={pos[a].x}
            y1={pos[a].y}
            x2={pos[b].x}
            y2={pos[b].y}
            stroke="rgb(var(--c-teal))"
            strokeWidth={1}
            strokeLinecap="round"
            strokeOpacity={0.55}
            variants={{ hidden: { pathLength: 0, opacity: 0 }, shown: { pathLength: 1, opacity: 1 } }}
            transition={{ duration: 0.9, ease: EASE, delay: 1.6 + i * 0.3 }}
          />
        ))}

        {STARS.map((s, i) => {
          const { x, y } = pos[s.id]
          const r = radius(s.mag)
          return (
            <motion.g
              key={s.id}
              variants={{ hidden: { opacity: 0, scale: 0.4 }, shown: { opacity: 1, scale: 1 } }}
              transition={{ duration: 0.6, ease: EASE, delay: 1.2 + i * 0.25 }}
              style={{ transformOrigin: `${x}px ${y}px`, transformBox: 'view-box' }}
            >
              <circle cx={x} cy={y} r={r * 5} fill="url(#birthstar-halo)" className="birthstar-twinkle" style={{ animationDelay: `${i * 1.3}s`, animationDuration: `${3.4 + i * 0.7}s` }} />
              <circle cx={x} cy={y} r={r} fill="#F4F6FF" />
            </motion.g>
          )
        })}
      </motion.svg>
    </div>
  )
}
