import { useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'

/** Seconds: each week rests on the calendar, then its page tears off and flies away. */
const HOLD = 0.6
const TEAR = 0.6
const WEEK = HOLD + TEAR
const WEEKS = 4
const DURATION = WEEKS * WEEK
/** A sliver of time for the torn page to jump back, unseen, as the next week. */
const SNAP = 0.001
const LINEAR = '0 0 1 1'
/** The page peels up quickly, then drifts; it speeds up as it flies off. */
const PEEL = '0.3 0 0.3 1'
const FLY = '0.6 0 0.9 0.7'
const FADE = '0.5 0 1 1'
const TILE = 'rgb(var(--c-teal-tint))'

/** The page sits below the header line; it tears from its top right corner. */
const PAGE = { x: 4, y: 11, width: 16, height: 10 }
const PIVOT = `${PAGE.x + PAGE.width} ${PAGE.y}`
const SPIN = 30
const AWAY = '9 -15'

const kt = (ts: number[]) => ts.map((t) => +(t / DURATION).toFixed(5)).join(';')
const loop = { dur: `${DURATION}s`, repeatCount: 'indefinite' as const }

/**
 * One tear per week: rest → torn away → snap back. `from`/`to` are the resting and flown
 * values; `at` is the fraction of the tear where the move starts (to fade late).
 */
function tear(from: string, to: string, spline: string, at = 0) {
  const times = [0]
  const vals = [from]
  const splines: string[] = []
  for (let k = 0; k < WEEKS; k++) {
    const start = k * WEEK + HOLD + at * TEAR
    const end = (k + 1) * WEEK - SNAP
    times.push(start, end, end + SNAP)
    vals.push(from, to, from)
    splines.push(LINEAR, spline, LINEAR)
  }
  return { keyTimes: kt(times), values: vals.join(';'), keySplines: splines.join(';'), calcMode: 'spline' as const }
}

/** Week `w` (0-based) shows for one week, offset by `shift` weeks; hidden otherwise. */
function showWeek(w: number, shift: number) {
  const from = ((w - shift + WEEKS) % WEEKS) * WEEK
  const times = [0, from, from + WEEK].filter((t, i, a) => t <= DURATION && a.indexOf(t) === i)
  const vals = times.map((t) => (t === from ? 1 : 0))
  if (from === 0) vals[0] = 1
  const keep = times.map((t, i) => [t, vals[i]] as const).filter(([t]) => t < DURATION)
  return {
    keyTimes: kt(keep.map(([t]) => t)),
    values: keep.map(([, v]) => v).join(';'),
    calcMode: 'discrete' as const,
  }
}

function Digit({ week }: { week: number }) {
  return (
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
  )
}

/**
 * "4 weeks": a tear-off calendar. Each week's page rests, then tears off from its corner and
 * flies away to show the next: 1, 2, 3, 4, then 1 again, looping. Same easing family as the
 * other work card icons. SVG <animate> so it runs in Safari; pauses while off screen; a still
 * week 1 under prefers-reduced-motion.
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

  const weeks = Array.from({ length: WEEKS }, (_, w) => w)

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
      {/* Lucide calendar */}
      <path d="M8 2v4M16 2v4" />
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M3 10h18" />

      {reduce ? (
        <Digit week={1} />
      ) : (
        <>
          {/* The page underneath: always one week ahead of the page on top. */}
          {weeks.map((w) => (
            <g key={w} opacity={0}>
              <animate attributeName="opacity" {...showWeek(w, 1)} {...loop} />
              <Digit week={w + 1} />
            </g>
          ))}
          {/* The page on top, which tears away each week and comes back as the next one. */}
          <g>
            <animateTransform attributeName="transform" type="translate" {...tear('0 0', AWAY, FLY)} {...loop} />
            <g>
              <animateTransform attributeName="transform" type="rotate" {...tear(`0 ${PIVOT}`, `${SPIN} ${PIVOT}`, PEEL)} {...loop} />
              <g>
                <animate attributeName="opacity" {...tear('1', '0', FADE, 0.35)} {...loop} />
                <rect {...PAGE} fill={TILE} strokeWidth={1} strokeOpacity={0}>
                  <animate attributeName="stroke-opacity" {...tear('0', '0.7', '0 0 0.2 1')} {...loop} />
                </rect>
                {weeks.map((w) => (
                  <g key={w} opacity={0}>
                    <animate attributeName="opacity" {...showWeek(w, 0)} {...loop} />
                    <Digit week={w + 1} />
                  </g>
                ))}
              </g>
            </g>
          </g>
        </>
      )}
    </svg>
  )
}
