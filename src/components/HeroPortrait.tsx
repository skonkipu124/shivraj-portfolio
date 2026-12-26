import { Code2, LayoutGrid, Stethoscope } from 'lucide-react'
import { useId, useLayoutEffect, useRef, useState } from 'react'
import portrait from '../assets/shivraj-portrait.webp'

const SKILLS = [
  { label: 'Clinical Workflows', Icon: Stethoscope },
  { label: 'Design Systems', Icon: LayoutGrid },
  { label: 'React + TypeScript', Icon: Code2 },
]
const FONT_WEIGHT = 600

/** Sizes for a ring that fills a box `size` px wide. Text stays readable on small screens instead of scaling down with the photo. */
function ringSizes(size: number) {
  const font = Math.min(16, Math.max(11.5, size * 0.037))
  const chip = font * 1.75
  const radius = size / 2 - chip / 2
  return { font, chip, radius, baseline: radius - font * 0.36, photo: 2 * (radius - chip / 2 - font * 0.95) }
}

/** Lays the skills around the circle with equal gaps, going round twice when there is room. Angles are in degrees. */
function layoutRing(size: number, family: string) {
  const s = ringSizes(size)
  const ctx = document.createElement('canvas').getContext('2d')
  if (ctx) ctx.font = `${FONT_WEIGHT} ${s.font}px ${family}`
  const deg = (px: number, r: number) => (px / r) * (180 / Math.PI)
  const textStart = deg(s.chip / 2 + s.font * 0.45, s.radius)
  const spans = SKILLS.map(({ label }) => {
    const width = ctx?.measureText(label).width ?? label.length * s.font * 0.56
    return deg(s.chip / 2, s.radius) + textStart + deg(width, s.baseline)
  })
  const used = spans.reduce((a, b) => a + b, 0)
  const rounds = (360 - used * 2) / (SKILLS.length * 2) >= deg(s.font * 1.2, s.radius) ? 2 : 1
  const gap = (360 - used * rounds) / (SKILLS.length * rounds)
  // the first skill sits centred at the top when the ring is still
  let at = deg(s.chip / 2, s.radius) - spans[0] / 2
  const items = Array.from({ length: SKILLS.length * rounds }, (_, i) => {
    const angle = at
    at += spans[i % SKILLS.length] + gap
    return { ...SKILLS[i % SKILLS.length], angle }
  })
  return { ...s, size, textStart, items }
}

/** Round portrait with the skills and their icons slowly circling it. The photo itself stays still. */
export default function HeroPortrait() {
  const box = useRef<HTMLElement>(null)
  const pathId = useId()
  const [ring, setRing] = useState<ReturnType<typeof layoutRing>>()

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    let live = true
    const measure = () => {
      if (live && el.clientWidth) setRing(layoutRing(el.clientWidth, getComputedStyle(el).fontFamily))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    // text widths change once the web font arrives
    document.fonts?.ready.then(measure)
    return () => {
      live = false
      ro.disconnect()
    }
  }, [])

  const c = ring ? ring.size / 2 : 0
  return (
    <figure ref={box} className="relative mx-auto flex aspect-square w-full max-w-[420px] items-center justify-center">
      <img
        src={portrait}
        alt="Shivraj Konkipudi"
        width={640}
        height={640}
        decoding="async"
        className="rounded-full object-cover"
        style={{ width: ring?.photo ?? '78%', height: ring?.photo ?? '78%' }}
      />
      <ul className="sr-only" aria-label="Skills">
        {SKILLS.map((s) => (
          <li key={s.label}>{s.label}</li>
        ))}
      </ul>
      {ring && (
        <div className="skill-ring pointer-events-none absolute inset-0" aria-hidden>
          <svg width={ring.size} height={ring.size} className="block overflow-visible">
            <defs>
              <path
                id={pathId}
                d={`M ${c} ${c - ring.baseline} a ${ring.baseline} ${ring.baseline} 0 0 1 0 ${2 * ring.baseline} a ${ring.baseline} ${ring.baseline} 0 0 1 0 ${-2 * ring.baseline}`}
              />
            </defs>
            {ring.items.map(({ label, Icon, angle }, i) => (
              <g key={i} transform={`rotate(${angle} ${c} ${c})`}>
                <circle cx={c} cy={c - ring.radius} r={ring.chip / 2} className="fill-teal-tint" />
                <Icon
                  x={c - ring.font / 2}
                  y={c - ring.radius - ring.font / 2}
                  size={ring.font}
                  className="text-teal"
                />
                <text transform={`rotate(${ring.textStart} ${c} ${c})`} className="fill-ink" fontSize={ring.font} fontWeight={FONT_WEIGHT}>
                  <textPath href={`#${pathId}`}>{label}</textPath>
                </text>
              </g>
            ))}
          </svg>
        </div>
      )}
    </figure>
  )
}
