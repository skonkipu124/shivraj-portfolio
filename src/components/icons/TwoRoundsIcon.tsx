import { useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { usePaused } from '../../lib/pause'

/** Seconds: a beat, check row one, a beat, check row two, hold, clear, rest. */
const LEAD = 0.3
const DRAW = 0.35
const GAP = 0.25
const HOLD = 0.8
const CLEAR = 0.3
const REST = 0.3
const DURATION = LEAD + DRAW + GAP + DRAW + HOLD + CLEAR + REST
const CHECK_AT = [LEAD, LEAD + DRAW + GAP]
const CLEAR_AT = LEAD + 2 * DRAW + GAP + HOLD
const EASE = '0.8 0 0.2 1'
const LINEAR = '0 0 1 1'

/** The two checklist rows: y of each row's centre. */
const ROWS = [11.5, 17]

const kt = (ts: number[]) => ts.map((t) => +(t / DURATION).toFixed(5)).join(';')
const loop = { dur: `${DURATION}s`, repeatCount: 'indefinite' as const, calcMode: 'spline' as const }

/** A check draws itself in (dash offset 1 → 0), stays, and fades with the other at the end. */
function draw(i: number) {
  const at = CHECK_AT[i]
  return { keyTimes: kt([0, at, at + DRAW, DURATION]), values: '1;1;0;0', keySplines: [LINEAR, EASE, LINEAR].join(';') }
}
function fade(i: number) {
  const at = CHECK_AT[i]
  return {
    keyTimes: kt([0, at, at + 0.05, CLEAR_AT, CLEAR_AT + CLEAR, DURATION]),
    values: '0;0;1;1;0;0',
    keySplines: [LINEAR, LINEAR, LINEAR, EASE, LINEAR].join(';'),
  }
}

/**
 * "2 rounds": a clipboard with two checklist rows. A check draws in on the first row, then on
 * the second, they hold, clear together, and the loop restarts. Same easing as the other work
 * card icons. SVG <animate> so it runs in Safari; pauses while off screen; both rows checked
 * and still under prefers-reduced-motion.
 */
export default function TwoRoundsIcon({ size = 24 }: { size?: number }) {
  const ref = useRef<SVGSVGElement>(null)
  const inView = useInView(ref, { margin: '-20px' })
  const paused = usePaused()
  const reduce = useReducedMotion()

  useEffect(() => {
    const svg = ref.current
    if (!svg || reduce) return
    if (inView && !paused) svg.unpauseAnimations()
    else svg.pauseAnimations()
  }, [inView, paused, reduce])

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
      {/* Lucide clipboard */}
      <rect x="8" y="2" width="8" height="4" rx="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      {ROWS.map((y, i) => (
        <g key={y}>
          <path d={`M13 ${y}h3.5`} strokeWidth={1.75} opacity={0.5} />
          <path d={`M7.5 ${y}l1.5 1.5 2.75-3`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={reduce ? 0 : 1} opacity={reduce ? 1 : 0}>
            {!reduce && (
              <>
                <animate attributeName="stroke-dashoffset" {...draw(i)} {...loop} />
                <animate attributeName="opacity" {...fade(i)} {...loop} />
              </>
            )}
          </path>
        </g>
      ))}
    </svg>
  )
}
