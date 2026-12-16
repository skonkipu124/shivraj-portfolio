import { useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'

/** Hold each pose, then swap in one smooth move with no stop halfway. */
const HOLD = 0.6
const SWAP = 1
const DURATION = 2 * (HOLD + SWAP)
/** How far each person steps aside, and their sizes in front and behind. */
const SIDE = 4.5
const FRONT = 1
const BACK = 0.6
/** Point the sizes scale around: the middle of the Lucide user glyph. */
const CX = 12
const CY = 12
/** Frames sampled per swap; the browser interpolates linearly between them. */
const SAMPLES = 24

/** cubic-bezier(0.8, 0, 0.2, 1), the easing the other card icons use. */
function ease(t: number) {
  const [x1, y1, x2, y2] = [0.8, 0, 0.2, 1]
  const bez = (a: number, b: number, u: number) => 3 * a * u * (1 - u) ** 2 + 3 * b * u * u * (1 - u) + u ** 3
  let lo = 0
  let hi = 1
  for (let k = 0; k < 30; k++) {
    const mid = (lo + hi) / 2
    if (bez(x1, x2, mid) < t) lo = mid
    else hi = mid
  }
  return bez(y1, y2, (lo + hi) / 2)
}
const smooth = (a: number, b: number, v: number) => {
  const u = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return u * u * (3 - 2 * u)
}

type Pose = { x: number; s: number; o: number }
/**
 * Pose at swap progress p (0 → 1) for someone stepping out to `dir` and going behind
 * (toBack) or coming to the front. One eased progress value drives every property, so the
 * step aside, the size change and the fade all flow as a single move.
 */
function pose(p: number, dir: -1 | 1, toBack: boolean): Pose {
  const e = ease(p)
  const depth = toBack ? e : 1 - e // 0 = front, 1 = behind
  return {
    x: +(dir * SIDE * Math.sin(Math.PI * e)).toFixed(3),
    s: +(FRONT + (BACK - FRONT) * depth).toFixed(3),
    o: +(1 - smooth(0.6, 1, depth)).toFixed(3),
  }
}

/** Keyframes for one person over the whole loop. The left person starts in front. */
function track(dir: -1 | 1) {
  const startsFront = dir === -1
  const frames: { t: number; p: Pose }[] = []
  const swap = (t0: number, toBack: boolean) => {
    for (let k = 0; k <= SAMPLES; k++) frames.push({ t: t0 + (SWAP * k) / SAMPLES, p: pose(k / SAMPLES, dir, toBack) })
  }
  frames.push({ t: 0, p: pose(0, dir, startsFront) })
  swap(HOLD, startsFront)
  swap(2 * HOLD + SWAP, !startsFront)
  return {
    keyTimes: frames.map((f) => +(f.t / DURATION).toFixed(5)).join(';'),
    x: frames.map((f) => `${f.p.x} 0`).join(';'),
    s: frames.map((f) => f.p.s).join(';'),
    o: frames.map((f) => f.p.o).join(';'),
  }
}
const LEFT = track(-1)
const RIGHT = track(1)
type Track = typeof LEFT

const loop = { dur: `${DURATION}s`, repeatCount: 'indefinite' } as const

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

function Person({ track }: { track: Track }) {
  return (
    <g>
      <animate attributeName="opacity" values={track.o} keyTimes={track.keyTimes} {...loop} />
      <g>
        <animateTransform attributeName="transform" type="translate" values={track.x} keyTimes={track.keyTimes} {...loop} />
        <g transform={`translate(${CX} ${CY})`}>
          <g>
            <animateTransform attributeName="transform" type="scale" values={track.s} keyTimes={track.keyTimes} {...loop} />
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
 * sight; then they swap back, each swap one continuous eased move. SVG can't animate stacking order, so the left person is drawn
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

  // The left person is on top until halfway through the first swap, then again from halfway
  // through the second.
  const half1 = ((HOLD + SWAP / 2) / DURATION).toFixed(4)
  const half2 = ((2 * HOLD + 1.5 * SWAP) / DURATION).toFixed(4)
  const onTop = (top: boolean) => (
    <animate attributeName="opacity" values={top ? '1;0;1' : '0;1;0'} keyTimes={`0;${half1};${half2}`} calcMode="discrete" {...loop} />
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
            <Person track={LEFT} />
          </g>
          <Person track={RIGHT} />
          <g>
            {onTop(true)}
            <Person track={LEFT} />
          </g>
        </>
      )}
    </svg>
  )
}
