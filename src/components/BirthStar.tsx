import { motion } from 'framer-motion'
import { EASE } from '../lib/motion'

/**
 * Hasta, the hand: Shivraj's birth star (janma nakshatra).
 * Born 2 Jan 1997, 11:00 IST, the Moon sat at about 169.8° sidereal (Lahiri), inside Hasta's 160°–173°20′ span.
 * Hasta's stars are the five bright stars of Corvus, drawn here from their real J2000 positions.
 *
 * Dark mode only. Lines trace in once the footer scrolls into view, then the stars keep a slow, uneven twinkle.
 */

type Star = { id: string; name: string; ra: number; dec: number; mag: number }

// RA in hours, Dec in degrees (J2000)
const STARS: Star[] = [
  { id: 'gamma', name: 'Gienah (γ Corvi)', ra: 12.2634, dec: -17.5419, mag: 2.59 },
  { id: 'delta', name: 'Algorab (δ Corvi), the yogatara', ra: 12.4977, dec: -16.5156, mag: 2.95 },
  { id: 'beta', name: 'Kraz (β Corvi)', ra: 12.5731, dec: -23.3967, mag: 2.65 },
  { id: 'eps', name: 'Minkar (ε Corvi)', ra: 12.1688, dec: -22.6198, mag: 3.0 },
  { id: 'alpha', name: 'Alchiba (α Corvi)', ra: 12.1402, dec: -24.7289, mag: 4.02 },
]

// Traced in this order: the four-star "palm", then the fifth star like an outstretched finger.
const LINES: [string, string][] = [
  ['gamma', 'delta'],
  ['delta', 'beta'],
  ['beta', 'eps'],
  ['eps', 'gamma'],
  ['eps', 'alpha'],
]

// Simple flat projection around the constellation's centre: east to the left, north up, as seen in the sky.
const RA0 = 12.355
const DEC0 = -20.62
const SCALE = 27
const W = 240
const H = 280
const pos = Object.fromEntries(
  STARS.map((s) => {
    const x = W / 2 - (s.ra - RA0) * 15 * Math.cos((DEC0 * Math.PI) / 180) * SCALE
    const y = H / 2 - (s.dec - DEC0) * SCALE
    return [s.id, { x, y }]
  }),
) as Record<string, { x: number; y: number }>

// A few faint background stars so the shape sits in a patch of sky, not on a blank card. Fixed, so it never jumps.
const DUST = [
  [18, 40, 0.6], [212, 22, 0.8], [228, 120, 0.5], [12, 160, 0.7], [96, 196, 0.5], [150, 120, 0.6],
  [200, 262, 0.7], [40, 268, 0.5], [118, 14, 0.5], [70, 108, 0.4], [176, 176, 0.45], [232, 220, 0.5],
] as const

const radius = (mag: number) => 1.2 + (4.2 - mag) * 1.1

export default function BirthStar({ className = '' }: { className?: string }) {
  return (
    <figure className={`pointer-events-auto select-none ${className}`} aria-label="Hasta, my birth star, drawn as the five stars of Corvus">
      <motion.svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full overflow-visible"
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
            transition={{ duration: 0.9, ease: EASE, delay: 0.5 + i * 0.55 }}
          />
        ))}

        {STARS.map((s, i) => {
          const { x, y } = pos[s.id]
          const r = radius(s.mag)
          return (
            <motion.g
              key={s.id}
              variants={{ hidden: { opacity: 0, scale: 0.4 }, shown: { opacity: 1, scale: 1 } }}
              transition={{ duration: 0.6, ease: EASE, delay: 0.2 + i * 0.5 }}
              style={{ transformOrigin: `${x}px ${y}px`, transformBox: 'view-box' }}
            >
              <title>{s.name}</title>
              <circle cx={x} cy={y} r={r * 5} fill="url(#birthstar-halo)" className="birthstar-twinkle" style={{ animationDelay: `${i * 1.3}s`, animationDuration: `${3.4 + i * 0.7}s` }} />
              <circle cx={x} cy={y} r={r} fill="#F4F6FF" />
              {/* invisible hit area so the star name shows on hover */}
              <circle cx={x} cy={y} r={12} fill="transparent" />
            </motion.g>
          )
        })}
      </motion.svg>
      <motion.figcaption
        className="-mx-16 mt-2 whitespace-nowrap text-center font-mono text-[11px] uppercase tracking-label text-muted"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 3.4 }}
      >
        <span className="text-ink">Hasta</span> · my birth star
        <span className="mt-1 block normal-case tracking-normal opacity-70">the hand, traced in Corvus</span>
      </motion.figcaption>
    </figure>
  )
}
