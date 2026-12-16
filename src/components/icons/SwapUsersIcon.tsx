import { useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'

/** Same rhythm as the other card icons: 0.6 s steps and the same easing. */
const STEP = 0.6
/** hold · split · swap in · hold · split · swap back = one loop */
const DURATION = STEP * 6
const KEY_TIMES = [0, 1, 2, 3, 4, 5, 6].map((k) => +(k / 6).toFixed(4)).join(';')
const SPLINES = Array(6).fill('0.8 0 0.2 1').join(';')
/** How far each person steps aside, and their sizes in front, mid-swap and behind. */
const SIDE = 4.5
const FRONT = 1
const MID = 0.85
const BACK = 0.6
/** Point the sizes scale around: the middle of the Lucide user glyph. */
const CX = 12
const CY = 12

type Pose = { x: number; s: number; o: number }
const front: Pose = { x: 0, s: FRONT, o: 1 }
const back: Pose = { x: 0, s: BACK, o: 0 }
const aside = (dir: -1 | 1): Pose => ({ x: dir * SIDE, s: MID, o: 1 })

/** Seven poses per person (one per key time). The left person starts in front. */
const LEFT: Pose[] = [front, front, aside(-1), back, back, aside(-1), front]
const RIGHT: Pose[] = [back, back, aside(1), front, front, aside(1), back]

const anim = { keyTimes: KEY_TIMES, keySplines: SPLINES, calcMode: 'spline', dur: `${DURATION}s`, repeatCount: 'indefinite' } as const

/** The Lucide "user" glyph, filled with the tile colour so the person in front hides the one behind. */
function Glyph() {
  return (
    <g>
      {/* backing the size of the outline, stroke included, so nothing behind peeks through */}
      <g stroke="none" style={{ fill: 'rgb(var(--c-teal-tint))' }}>
        <path d="M4 22v-3a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v3z" />
        <circle cx="12" cy="7" r="5" />
      </g>
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </g>
  )
}

function Person({ poses }: { poses: Pose[] }) {
  return (
    <g>
      <animate attributeName="opacity" values={poses.map((p) => p.o).join(';')} {...anim} />
      <g>
        <animateTransform attributeName="transform" type="translate" values={poses.map((p) => `${p.x} 0`).join(';')} {...anim} />
        <g transform={`translate(${CX} ${CY})`}>
          <g>
            <animateTransform attributeName="transform" type="scale" values={poses.map((p) => p.s).join(';')} {...anim} />
            <g transform={`translate(${-CX} ${-CY})`}>
              <Glyph />
            </g>
          </g>
        </g>
      </g>
    </g>
  )
}

/**
 * "2 roles": two people stand one behind the other, so only the front one shows. They step
 * apart to the left and right, swap places, and the one now behind shrinks away out of
 * sight; then they swap back. SVG can't animate stacking order, so the left person is drawn
 * twice, under and over the right one, and only the copy that should be on top is shown.
 * SVG <animate> so it runs in Safari; pauses while off screen; a single still user under
 * prefers-reduced-motion.
 */
export default function SwapUsersIcon({ size = 24 }: { size?: number }) {
  const ref = useRef<SVGSVGElement>(null)
  const inView = useInView(ref, { margin: '-20px' })
  const reduce = !!useReducedMotion()

  useEffect(() => {
    const svg = ref.current
    if (!svg || reduce) return
    if (inView) svg.unpauseAnimations()
    else svg.pauseAnimations()
  }, [inView, reduce])

  // The left person is on top until the swap's halfway point, then again from the second one.
  const onTop = (top: boolean) => (
    <animate
      attributeName="opacity"
      values={top ? '1;0;1' : '0;1;0'}
      keyTimes={`0;${(2 / 6).toFixed(4)};${(5 / 6).toFixed(4)}`}
      calcMode="discrete"
      dur={`${DURATION}s`}
      repeatCount="indefinite"
    />
  )

  return (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      overflow="visible"
      aria-hidden
    >
      {reduce ? (
        <Glyph />
      ) : (
        <>
          <g opacity={0}>
            {onTop(false)}
            <Person poses={LEFT} />
          </g>
          <Person poses={RIGHT} />
          <g>
            {onTop(true)}
            <Person poses={LEFT} />
          </g>
        </>
      )}
    </svg>
  )
}
