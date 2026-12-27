import type { CSSProperties } from 'react'
import { leafD, type Shape } from '../lib/leaves'
import { SIGN_LINKS, SIGN_STARS, SIGN_VIEW, starCorners } from '../lib/capricorn'

/**
 * The header's share of the footer's scene. The footer is the ground, so the header is what hangs overhead: a branch
 * of the same tree. By day it has the tree's autumn leaves and a few have come loose; by night it is a blue
 * silhouette, like the tree by the lake, and the Capricorn shines beside it.
 *
 * Still, but for a very slow sway, and nothing here answers the pointer. Colors and layout are in index.css (.canopy).
 */

/** Leaf colors: a few of the autumn tree's and of the night tree's (TONES in AutumnScene, LEAF_TONES in NightLakeScene). */
const DAY = ['#FAD05A', '#F7B43C', '#F3962A', '#EB7A21', '#DF611D', '#E3B843']
const NIGHT = ['#24496A', '#1F4160', '#1B3D59', '#173450', '#122A42', '#1F4160']

type Point = [number, number]
type Twig = { from: Point; bend: Point; to: Point; width: number; leaves: number }
type Leaf = { x: number; y: number; rot: number; size: number; shape: Shape; tone: number }

const W = 320
const H = 68
/** The branch comes in over the top edge on the right and reaches left. The first is the limb, the rest grow from it. */
const TWIGS: Twig[] = [
  { from: [318, -14], bend: [226, 22], to: [86, 17], width: 6, leaves: 12 },
  { from: [240, 5], bend: [206, 22], to: [176, 43], width: 2.2, leaves: 8 },
  { from: [178, 13], bend: [150, 20], to: [122, 38], width: 2, leaves: 6 },
  { from: [284, -4], bend: [262, 14], to: [250, 34], width: 2, leaves: 6 },
  { from: [262, 1], bend: [226, -4], to: [198, 0], width: 2, leaves: 5 },
]

const along = ({ from, bend, to }: Twig, t: number): Point => {
  const at = (i: 0 | 1) => (1 - t) ** 2 * from[i] + 2 * (1 - t) * t * bend[i] + t * t * to[i]
  return [at(0), at(1)]
}

/** A twig's outline: as wide as `width` where it grows from, and thin at its tip. */
const bark = ({ from: [x, y], bend: [bx, by], to, width }: Twig) =>
  `M${x} ${y - width / 2}Q${bx} ${by - width / 3} ${to[0]} ${to[1] - 0.5}v1Q${bx} ${by + width / 3} ${x} ${y + width / 2}Z`

/** Leaves on both sides of a twig, turned toward its tip. `n` stands in for chance, so they never reshuffle. */
const LEAVES: Leaf[] = TWIGS.flatMap((twig, i) =>
  Array.from({ length: twig.leaves }, (_, j) => {
    const n = (k: number) => (Math.sin((i * 31 + j * 7 + k) * 12.9898) * 43758.5453) % 1
    const last = j === twig.leaves - 1
    const t = last ? 1 : 0.1 + (0.86 * j) / (twig.leaves - 1)
    const [x, y] = along(twig, t)
    const [x0, y0] = along(twig, t - 0.02)
    const side = last ? 0 : j % 2 ? 1 : -1
    const heading = Math.atan2(y - y0, x - x0) + side * (0.85 + n(1) * 0.3)
    const size = 8 + n(2) * 1.6
    return {
      x: x + Math.cos(heading) * size * 0.95,
      y: y + Math.sin(heading) * size * 0.95,
      rot: (heading * 180) / Math.PI + 90,
      size,
      shape: !last && Math.abs(n(3)) < 0.25 ? 'maple' : Math.abs(n(3)) < 0.65 ? 'birch' : 'oval',
      tone: Math.floor(Math.abs(n(4)) * DAY.length),
    }
  }),
)

const LOOSE: Leaf[] = [
  { x: 150, y: 24, rot: 60, size: 7.5, shape: 'maple', tone: 3 },
  { x: 92, y: 45, rot: -50, size: 7, shape: 'oval', tone: 1 },
  { x: 24, y: 30, rot: 110, size: 6.5, shape: 'birch', tone: 4 },
]

function LeafMark({ x, y, rot, size, shape, tone }: Leaf) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed()})`}>
      <path className="leaf" d={leafD(shape, size)} style={{ '--day': DAY[tone], '--night': NIGHT[tone] } as CSSProperties} />
      <path className="vein" d={`M0 ${(-size * 0.7).toFixed(1)}V${(size * 0.7).toFixed(1)}`} strokeWidth={0.6} />
    </g>
  )
}

export default function HeaderCanopy() {
  return (
    <div className="canopy" aria-hidden>
      <svg className="canopy-loose" width={180} height={H} viewBox={`0 0 180 ${H}`}>
        {LOOSE.map((leaf, i) => (
          <g key={i} className="canopy-bob" style={{ animationDelay: `${i * -2.6}s` }}>
            <LeafMark {...leaf} />
          </g>
        ))}
      </svg>
      <svg className="canopy-sign" width={84} height={H} viewBox={`${SIGN_VIEW.x - 365} ${SIGN_VIEW.y - 295} 730 590`}>
        <path
          d={SIGN_LINKS.map(([a, b]) => `M${SIGN_STARS[a].x} ${SIGN_STARS[a].y}L${SIGN_STARS[b].x} ${SIGN_STARS[b].y}`).join('')}
          stroke="#96D7FF"
          strokeOpacity={0.28}
          strokeWidth={6}
        />
        {SIGN_STARS.map((s, i) => (
          <polygon key={i} points={starCorners(s).map((c) => c.map((v) => v.toFixed(1))).join(' ')} fill="#EAF5FF" />
        ))}
      </svg>
      <svg className="canopy-branch" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fill="none">
        <g className="canopy-sway">
          {TWIGS.map((twig, i) => (
            <path key={i} className="bark" d={bark(twig)} />
          ))}
          {LEAVES.map((leaf, i) => (
            <LeafMark key={i} {...leaf} />
          ))}
        </g>
      </svg>
    </div>
  )
}
