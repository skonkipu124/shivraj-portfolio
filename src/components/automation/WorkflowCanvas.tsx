import {
  Check,
  CircleCheckBig,
  FileSearch,
  Filter,
  FolderOpen,
  Link2,
  ListTodo,
  Mail,
  MapPin,
  PackageSearch,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Table2,
  Truck,
  type LucideIcon,
} from 'lucide-react'
import { useInView } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { STAGES, type FlowNode, type NodeKind, type Stage } from '../../data/automation'
import { SHORT, useMedia } from '../../lib/useMedia'

/* The canvas keeps n8n's dark look in both themes, so its colors are fixed. */
const KIND: Record<NodeKind, { Icon: LucideIcon; color: string }> = {
  folder: { Icon: FolderOpen, color: 'text-[#F5C451]' },
  read: { Icon: FileSearch, color: 'text-[#A9B8FF]' },
  address: { Icon: MapPin, color: 'text-[#FFB067]' },
  filter: { Icon: Filter, color: 'text-[#7FB2FF]' },
  sheet: { Icon: Table2, color: 'text-[#4CCB7F]' },
  mail: { Icon: Mail, color: 'text-[#FF8A80]' },
  tracking: { Icon: Truck, color: 'text-[#6FD6E8]' },
  match: { Icon: Link2, color: 'text-[#4CCB7F]' },
  search: { Icon: PackageSearch, color: 'text-[#F5C451]' },
  task: { Icon: ListTodo, color: 'text-[#A9B8FF]' },
  complete: { Icon: CircleCheckBig, color: 'text-[#4CCB7F]' },
}

const STEPS: FlowNode[] = STAGES.flatMap((s) => s.nodes)
const STEP_MS = 1900

type Status = 'idle' | 'running' | 'paused' | 'done'
type ViewProps = { active: number; statusOf: (i: number) => Status; onPick: (i: number) => void }

const lineColor = (reached: boolean) => (reached ? '#4CCB7F' : '#858A9A')

export function NodeIcon({ node, active, status }: { node: FlowNode; active: boolean; status: Status }) {
  const { Icon, color } = KIND[node.kind]
  const border =
    status === 'running'
      ? 'border-[#FF8A6B] shadow-[0_0_0_4px_rgba(255,109,90,0.25)]'
      : active
        ? 'border-[#E4E6ED] shadow-[0_0_0_3px_rgba(228,230,237,0.2)]'
        : status === 'done'
          ? 'border-[#4CCB7F]'
          : 'border-[#4A4D59] group-hover:border-[#8A8FA0]'
  return (
    <span className={`relative flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-xl border-2 bg-[#2A2C34] transition-[border-color,box-shadow] duration-300 ${border}`}>
      <Icon size={24} className={color} aria-hidden />
      {(status === 'running' || status === 'paused') && (
        <span className="absolute -right-3 -top-3 flex h-7 w-7 items-center justify-center rounded-full bg-[#FF6D5A] text-[#1B0906]">
          {status === 'running' ? <RefreshCw size={16} strokeWidth={2.5} className="flow-spin" aria-hidden /> : <Pause size={14} strokeWidth={2.5} aria-hidden />}
        </span>
      )}
      {status === 'done' && (
        <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#4CCB7F] text-[#0C2116]">
          <Check size={13} strokeWidth={3} aria-hidden />
        </span>
      )}
    </span>
  )
}

function StageHead({ stage }: { stage: Stage }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
      <h3 className="!font-sans text-[14.5px] font-semibold !tracking-normal !text-white">{stage.title}</h3>
      <span className="text-[13px] text-[#B4B8C5]">{stage.time}</span>
    </div>
  )
}

/* Wide layout: six steps on the first row, then three and three on the second, joined as one path. */
const COLS = 6
const ROOMY = { rowH: 160, gap: 40, nodeY: 82 }
/** Tighter rows, so the run button and step details fit on a short laptop screen together. */
const TIGHT = { rowH: 138, gap: 20, nodeY: 74 }
type Size = typeof ROOMY

const xOf = (i: number) => (((i % COLS) + 0.5) / COLS) * 100
const yOf = (i: number, s: Size) => Math.floor(i / COLS) * (s.rowH + s.gap) + s.nodeY

function edgePath(i: number, s: Size) {
  const [x1, y1, x2, y2] = [xOf(i), yOf(i, s), xOf(i + 1), yOf(i + 1, s)]
  if (y1 === y2) return `M${x1} ${y1} H${x2}`
  const mid = s.rowH + s.gap / 2
  const r = Math.min(12, s.gap / 2)
  return `M${x1} ${y1} H97.4 Q98.6 ${y1} 98.6 ${y1 + r} V${mid - r} Q98.6 ${mid} 97.4 ${mid} H2.6 Q1.4 ${mid} 1.4 ${mid + r} V${y2 - r} Q1.4 ${y2} 2.6 ${y2} H${x2}`
}

function WideFlow({ active, statusOf, onPick }: ViewProps) {
  const size = useMedia(SHORT) ? TIGHT : ROOMY
  const { rowH, gap } = size
  const height = rowH * 2 + gap
  return (
    <div className="relative" style={{ height }}>
      {STAGES.map((s, i) => (
        <div
          key={s.id}
          className="absolute rounded-xl border border-[#34363F] bg-[#1F2027]/80 py-3 pl-7 pr-4"
          style={i === 0 ? { left: 0, right: 0, top: 0, height: rowH } : { left: i === 1 ? 0 : 'calc(50% + 6px)', width: 'calc(50% - 6px)', top: rowH + gap, height: rowH }}
        >
          <StageHead stage={s} />
        </div>
      ))}
      <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" fill="none" aria-hidden>
        {STEPS.slice(0, -1).map((n, i) => (
          <path key={n.id} d={edgePath(i, size)} stroke={lineColor(statusOf(i) === 'done')} strokeWidth={3} vectorEffect="non-scaling-stroke" className="flow-line" />
        ))}
      </svg>
      {STEPS.map((n, i) => (
        <button
          key={n.id}
          type="button"
          onClick={() => onPick(i)}
          aria-pressed={active === i}
          className="group absolute flex -translate-x-1/2 flex-col items-center gap-2"
          style={{ left: `${xOf(i)}%`, top: yOf(i, size) - 30, width: `${100 / COLS - 1}%` }}
        >
          <NodeIcon node={n} active={active === i} status={statusOf(i)} />
          <span className="text-center text-[13.5px] font-medium leading-tight text-[#E4E6ED]">{n.label}</span>
        </button>
      ))}
    </div>
  )
}

/** Phones and tablets: the same path running straight down. */
function CompactFlow({ active, statusOf, onPick }: ViewProps) {
  return (
    <div className="space-y-4">
      {STAGES.map((s, j) => (
        <div key={s.id} className="relative rounded-xl border border-[#34363F] bg-[#1F2027]/80 p-4">
          {j < STAGES.length - 1 && (
            <svg className="absolute left-[44px] top-[calc(100%-15px)] h-8 w-1" fill="none" aria-hidden>
              <line x1="2" y1="2" x2="2" y2="100%" stroke={lineColor(statusOf(STEPS.indexOf(s.nodes[s.nodes.length - 1])) === 'done')} strokeWidth={3} className="flow-line" />
            </svg>
          )}
          <StageHead stage={s} />
          <ol className="mt-4">
            {s.nodes.map((n, k) => {
              const i = STEPS.indexOf(n)
              return (
                <li key={n.id} className={`relative ${k < s.nodes.length - 1 ? 'pb-8' : ''}`}>
                  {k < s.nodes.length - 1 && (
                    <svg className="absolute left-[28px] top-[60px] h-[calc(100%-60px)] w-1" fill="none" aria-hidden>
                      <line x1="2" y1="2" x2="2" y2="100%" stroke={lineColor(statusOf(i) === 'done')} strokeWidth={3} className="flow-line" />
                    </svg>
                  )}
                  <button type="button" data-step={i} onClick={() => onPick(i)} aria-pressed={active === i} className="group flex w-full items-center gap-5 text-left">
                    <NodeIcon node={n} active={active === i} status={statusOf(i)} />
                    <span className="text-[15px] font-medium leading-tight text-[#E4E6ED]">{n.label}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
      ))}
    </div>
  )
}

const WIDE = '(min-width: 1024px)'

export default function WorkflowCanvas() {
  const wide = useMedia(WIDE)
  const [active, setActive] = useState(0)
  // The step the sample order has reached, or null before the first run. STEPS.length means finished.
  const [step, setStep] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const inView = useInView(root)
  const panel = useRef<HTMLDivElement>(null)
  // Follow the running step down the page on small screens until the reader scrolls for themselves.
  const follow = useRef(false)

  const finished = step === STEPS.length

  useEffect(() => {
    if (!playing || step === null) return
    const timer = window.setTimeout(() => {
      const next = step + 1
      setStep(next)
      if (next === STEPS.length) setPlaying(false)
      else setActive(next)
    }, STEP_MS)
    return () => window.clearTimeout(timer)
  }, [playing, step])

  useEffect(() => {
    if (!playing) return
    const stop = () => {
      follow.current = false
    }
    window.addEventListener('wheel', stop, { passive: true })
    window.addEventListener('touchmove', stop, { passive: true })
    return () => {
      window.removeEventListener('wheel', stop)
      window.removeEventListener('touchmove', stop)
    }
  }, [playing])

  useEffect(() => {
    if (!playing || wide || !follow.current) return
    const box = root.current?.querySelector(`[data-step="${active}"]`)?.getBoundingClientRect()
    if (!box) return
    // 150 clears the sticky site header and section nav.
    const bottom = window.innerHeight - (panel.current?.offsetHeight ?? 0) - 24
    if (box.top < 150 || box.bottom > bottom) {
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      window.scrollBy({ top: box.top - 210, behavior: calm ? 'auto' : 'smooth' })
    }
  }, [playing, wide, active])

  const statusOf = (i: number): Status => {
    if (step === null || i > step) return 'idle'
    if (i < step) return 'done'
    return playing ? 'running' : 'paused'
  }

  const toggle = () => {
    if (playing) return setPlaying(false)
    const from = step === null || finished ? 0 : step
    follow.current = true
    setStep(from)
    setActive(from)
    setPlaying(true)
  }
  const pick = (i: number) => {
    setPlaying(false)
    setActive(i)
  }

  const node = STEPS[active]
  const View = wide ? WideFlow : CompactFlow
  const ButtonIcon = playing ? Pause : finished ? RotateCcw : Play

  return (
    <div ref={root} data-offscreen={!inView || undefined} className="overflow-clip rounded-2xl border border-[#34363F] bg-[#17181D]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#34363F] px-4 py-3 short:!py-1.5 sm:px-5">
        <p className="text-[14px] font-medium text-[#E4E6ED]" role="status">
          {finished ? `Finished. All ${STEPS.length} steps done.` : step === null ? 'Ready to run' : `${playing ? 'Running' : 'Paused at'} step ${step + 1} of ${STEPS.length}`}
        </p>
        <button
          type="button"
          onClick={toggle}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#FF6D5A] px-5 text-[14.5px] font-semibold text-[#1B0906] transition-colors hover:bg-[#FF8A7A]"
        >
          <ButtonIcon size={16} aria-hidden />
          {playing ? 'Pause' : finished ? 'Run again' : step === null ? 'Execute workflow' : 'Continue'}
        </button>
      </div>

      <div className="p-4 short:!px-3 short:!py-2 sm:p-5" style={{ backgroundImage: 'radial-gradient(#2C2E37 1px, transparent 1px)', backgroundSize: '18px 18px' }}>
        <View active={active} statusOf={statusOf} onPick={pick} />
      </div>

      <div
        ref={panel}
        className="sticky bottom-0 grid gap-x-8 gap-y-2 border-t border-[#34363F] bg-[#1F2027] px-4 py-4 short:!min-h-[92px] short:!py-3 sm:px-5 lg:static lg:min-h-[104px] lg:grid-cols-[minmax(0,1fr)_300px]"
      >
        <div>
          <p className="text-[16px] font-semibold text-white">{node.label}</p>
          <p className="mt-1 max-w-[62ch] text-[14.5px] leading-relaxed text-[#C3C7D3]">{node.detail}</p>
        </div>
        <div>
          <p className="text-[13px] text-[#9DA2B2]">Sample order</p>
          <p className="mt-0.5 text-[14.5px] font-medium text-[#8FE0B0]">{node.sample}</p>
        </div>
      </div>
    </div>
  )
}
