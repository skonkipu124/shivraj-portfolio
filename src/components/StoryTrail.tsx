import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { useEffect, useState, type ReactNode, type RefObject } from 'react'

/**
 * Background story for the home page, told as an expedition in thin line art:
 * the hero mountains (discover) → a trail map (research) → base camp (prototype)
 * → a rope bridge (build) → a cairn (test) → the summit at sunrise (launch).
 * One trail line connects the stops and draws itself as the visitor scrolls.
 * Large screens only: the stops live in the side margins beside the content, and the
 * summit sits in the space the home page leaves below Selected Work (lg:pb-52).
 */

type Stop = { key: string; side: 'left' | 'right'; y: number; size: number; title: string; caption: string; art: ReactNode }
type Layout = { w: number; h: number; left: number; right: number; startY: number; stops: Stop[] }

const STROKE = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.2, strokeLinecap: 'round', strokeLinejoin: 'round', vectorEffect: 'non-scaling-stroke' } as const

const MapArt = (
  <g {...STROKE}>
    <path d="M10 30 L35 22 L60 30 L88 22 L88 76 L60 84 L35 76 L10 84 Z" />
    <path d="M35 22 L35 76 M60 30 L60 84" opacity={0.6} />
    <path d="M18 72 C28 58 40 68 48 54 S66 40 76 34" strokeDasharray="3 4" />
    <path d="M73 30 L80 37 M80 30 L73 37" />
    <circle cx={18} cy={72} r={2} />
  </g>
)

const CampArt = (
  <g {...STROKE}>
    <path d="M6 82 L94 82" />
    <path d="M16 82 L44 34 L72 82" />
    <path d="M44 34 L50 30 L80 76 L72 82" opacity={0.7} />
    <path d="M37 82 L44 62 L51 82" />
    <path d="M44 34 L44 20 L54 24 L44 28" />
    <path d="M84 82 L84 74 M76 74 L84 54 L92 74 Z" />
    <path d="M24 76 Q22 70 26 66 Q26 72 30 70 Q30 76 26 78" opacity={0.8} />
  </g>
)

function bridgeArt() {
  // deck and handrail are both shallow quadratic sags between two cliffs; hangers join them
  const q = (t: number, a: number, c: number) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * c + t * t * a
  const hangers = [0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map((t) => {
    const x = 18 + 64 * t
    return `M${x.toFixed(1)} ${q(t, 34, 50).toFixed(1)} L${x.toFixed(1)} ${q(t, 46, 62).toFixed(1)}`
  })
  return (
    <g {...STROKE}>
      <path d="M2 88 L6 46 L18 46 L24 88" />
      <path d="M98 88 L94 46 L82 46 L76 88" />
      <path d="M18 46 Q50 62 82 46" />
      <path d="M18 34 Q50 50 82 34" />
      <path d="M18 46 L18 32 M82 46 L82 32" />
      <path d={hangers.join(' ')} opacity={0.7} />
    </g>
  )
}

const CairnArt = (
  <g {...STROKE}>
    <ellipse cx={50} cy={78} rx={24} ry={7} />
    <ellipse cx={48} cy={64} rx={18} ry={6} />
    <ellipse cx={52} cy={52} rx={13} ry={5} />
    <ellipse cx={50} cy={42} rx={8} ry={4} />
    <path d="M10 86 L90 86" opacity={0.6} />
  </g>
)

const SummitArt = (
  <g {...STROKE}>
    <path d="M72 70 A16 16 0 0 1 104 70" opacity={0.8} />
    <path d="M88 48 L88 42 M101 53 L105 49 M75 53 L71 49" opacity={0.7} />
    <path d="M2 92 C14 84 22 72 32 64 C38 60 40 66 46 58 C52 48 56 34 62 28 C66 32 70 44 76 52 C84 62 96 76 118 92" />
    <path d="M62 28 C60 40 54 50 50 62" opacity={0.6} />
    <path d="M62 28 L62 8 L76 12 L62 16" />
  </g>
)

const FADE_CENTRE = 'linear-gradient(90deg, #000 0%, #000 12%, rgba(0,0,0,0.12) 28%, rgba(0,0,0,0.12) 72%, #000 88%, #000 100%)'

function useLayout(container: RefObject<HTMLDivElement | null>) {
  const [layout, setLayout] = useState<Layout | null>(null)
  useEffect(() => {
    const el = container.current
    if (!el) return
    const measure = () => {
      const box = el.getBoundingClientRect()
      const work = document.getElementById('selected-work')
      const hero = document.getElementById('hero')
      if (!work || !hero) return
      const wb = work.getBoundingClientRect()
      const top = wb.top - box.top
      const h = box.height
      const w = box.width
      const content = work.firstElementChild?.getBoundingClientRect()
      const inset = content ? content.left - box.left : 160
      const left = Math.max(70, inset - 70)
      const right = w - left
      const startY = hero.getBoundingClientRect().bottom - box.top
      setLayout({
        w,
        h,
        left,
        right,
        startY,
        stops: [
          { key: 'map', side: 'left', y: top + 90, size: 130, title: 'Research', caption: 'Map the terrain', art: MapArt },
          { key: 'camp', side: 'right', y: top + wb.height * 0.28, size: 140, title: 'Prototype', caption: 'Set up base camp', art: CampArt },
          { key: 'bridge', side: 'left', y: top + wb.height * 0.55, size: 140, title: 'Build', caption: 'Bridge the gaps', art: bridgeArt() },
          { key: 'cairn', side: 'right', y: top + wb.height * 0.8, size: 120, title: 'Test', caption: 'Mark what works', art: CairnArt },
          { key: 'summit', side: 'right', y: h - 30, size: 210, title: 'Launch', caption: 'Reach the summit', art: SummitArt },
        ],
      })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [container])
  return layout
}

/** One smooth switchback trail through every stop, with vertical tangents at each turn. */
function trailPath(l: Layout) {
  const pts = [{ x: l.w * 0.42, y: l.startY - 20 }, ...l.stops.map((s) => ({ x: s.side === 'left' ? l.left : s.key === 'summit' ? l.w * 0.7 : l.right, y: s.y - s.size * 0.15 }))]
  let d = `M${pts[0].x} ${pts[0].y}`
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]
    const b = pts[i]
    const my = (b.y - a.y) * 0.5
    d += ` C${a.x} ${a.y + my} ${b.x} ${b.y - my} ${b.x} ${b.y}`
  }
  return d
}

export default function StoryTrail({ container }: { container: RefObject<HTMLDivElement | null> }) {
  const layout = useLayout(container)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: container, offset: ['start start', 'end end'] })
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 })
  if (!layout) return null
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 hidden overflow-hidden text-muted lg:block" aria-hidden>
      <svg
        width={layout.w}
        height={layout.h}
        className="absolute left-0 top-0 opacity-50"
        // the trail fades out behind the centre column, so it reads as passing behind the content
        style={{ maskImage: FADE_CENTRE, WebkitMaskImage: FADE_CENTRE }}
      >
        <path d={trailPath(layout)} {...STROKE} strokeDasharray="2 6" opacity={0.35} />
        {reduce ? <path d={trailPath(layout)} {...STROKE} /> : <motion.path d={trailPath(layout)} {...STROKE} style={{ pathLength: progress }} />}
      </svg>
      {layout.stops.map((s) => {
        const cx = s.side === 'left' ? layout.left : s.key === 'summit' ? layout.w * 0.7 : layout.right
        return (
          <motion.figure
            key={s.key}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 0.6, y: 0 }}
            viewport={{ once: true, margin: '-10% 0px' }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="absolute flex flex-col items-center"
            style={{ left: cx - s.size / 2, top: s.y - s.size * 0.85, width: s.size }}
          >
            <svg viewBox={s.key === 'summit' ? '0 0 120 96' : '0 0 100 96'} width={s.size} height={s.size * 0.8} className="overflow-visible">
              {s.art}
            </svg>
            <figcaption className="mt-2 text-center font-mono text-[10.5px] uppercase leading-snug tracking-label">
              <span className="text-ink">{s.title}</span>
              <br />
              {s.caption}
            </figcaption>
          </motion.figure>
        )
      })}
    </div>
  )
}
