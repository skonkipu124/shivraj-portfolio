import { useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'

/** Seconds: a beat, then a page flips up every FLIP + HOLD; hold on week 4, pages drop back. */
const LEAD = 0.3
const FLIP = 0.6
const HOLD = 0.45
const END_HOLD = 0.8
const STAGGER = 0.08
const DROP = 0.6
const TAIL = 0.1
const FLIP_AT = [0, 1, 2].map((i) => LEAD + i * (FLIP + HOLD))
const DROP_START = FLIP_AT[2] + FLIP + END_HOLD
/** Pages drop back in reverse, the last flipped first, so week 1 lands on top. */
const DROP_AT = [0, 1, 2].map((i) => DROP_START + (2 - i) * STAGGER)
const DURATION = DROP_START + 2 * STAGGER + DROP + TAIL
const EASE = '0.8 0 0.2 1'
const LINEAR = '0 0 1 1'
const TILE = 'rgb(var(--c-teal-tint))'

/** Hinge of the pages: the calendar's header line. */
const HINGE = 10
/** Scale 0 is a degenerate transform; flatten to almost nothing instead. */
const FLAT = 0.001

const kt = (ts: number[]) => ts.map((t) => +(t / DURATION).toFixed(5)).join(';')
const loop = { dur: `${DURATION}s`, repeatCount: 'indefinite' as const, calcMode: 'spline' as const }

/** Keyframes: eased where the value changes, linear (a hold) where it doesn't. */
function track(keys: [number, number | string][]) {
  const times = [0, ...keys.map(([t]) => t), DURATION]
  const vals = [keys[0][1], ...keys.map(([, v]) => v), keys[keys.length - 1][1]]
  const splines = vals.slice(1).map((v, i) => (v === vals[i] ? LINEAR : EASE))
  return { keyTimes: kt(times), values: vals.join(';'), keySplines: splines.join(';') }
}

function fold(i: number) {
  const up = FLIP_AT[i]
  const down = DROP_AT[i]
  return track([
    [up, '1 1'],
    [up + FLIP, `1 ${FLAT}`],
    [down, `1 ${FLAT}`],
    [down + DROP, '1 1'],
  ])
}

/** A faint edge shows the page while it is moving, and is gone while it lies flat. */
function edge(i: number) {
  const up = FLIP_AT[i]
  const down = DROP_AT[i]
  return track([
    [up, 0],
    [up + FLIP / 2, 0.6],
    [up + FLIP, 0],
    [down, 0],
    [down + DROP / 2, 0.6],
    [down + DROP, 0],
  ])
}

function Page({ week }: { week: number }) {
  return (
    <>
      <rect x="4" y={HINGE + 0.9} width="16" height="10.1" fill={TILE} stroke="none" />
      <text
        x="12"
        y="16.2"
        fill="currentColor"
        stroke="none"
        fontSize="8.5"
        fontWeight="700"
        textAnchor="middle"
        dominantBaseline="central"
      >
        {week}
      </text>
    </>
  )
}

/**
 * "4 weeks": a tear-off calendar. Pages 1, 2 and 3 flip up over the header one after another,
 * week 4 holds, then the pages drop back down in turn and the loop restarts. Same easing as
 * the other work card icons. SVG <animateTransform> so it runs in Safari; pauses while off
 * screen; shows week 4, still, under prefers-reduced-motion.
 */
export default function FlipCalendarIcon({ size = 24 }: { size?: number }) {
  const ref = useRef<SVGSVGElement>(null)
  const inView = useInView(ref, { margin: '-20px' })
  const reduce = useReducedMotion()

  useEffect(() => {
    const svg = ref.current
    if (!svg || reduce) return
    if (inView) svg.unpauseAnimations()
    else svg.pauseAnimations()
  }, [inView, reduce])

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
      aria-hidden
    >
      {/* Week 4 is the last page; weeks 3, 2, 1 lie on top of it. */}
      <Page week={4} />
      {!reduce &&
        [2, 1, 0].map((i) => (
          <g key={i} transform={`translate(0 ${HINGE})`}>
            <g>
              <animateTransform attributeName="transform" type="scale" {...fold(i)} {...loop} />
              <g transform={`translate(0 ${-HINGE})`}>
                <Page week={i + 1} />
                <rect x="4" y={HINGE + 0.9} width="16" height="10.1" strokeWidth={1} strokeOpacity={0}>
                  <animate attributeName="stroke-opacity" {...edge(i)} {...loop} />
                </rect>
              </g>
            </g>
          </g>
        ))}
      {/* Lucide calendar */}
      <path d="M8 2v4M16 2v4" />
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M3 10h18" />
    </svg>
  )
}
