import {
  CalendarClock,
  Code2,
  FileText,
  Filter,
  FolderOpen,
  GitBranch,
  Hourglass,
  Mail,
  Merge,
  Pause,
  Play,
  Server,
  Table2,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { CANVAS_COLS, LANES, ORDER_PATH, type FlowNode, type Lane, type NodeKind } from '../../data/automation'

/* The canvas keeps n8n's dark look in both themes, so its colors are fixed. */
const KIND: Record<NodeKind, { Icon: LucideIcon; color: string }> = {
  clock: { Icon: CalendarClock, color: 'text-[#D4D7E0]' },
  drive: { Icon: FolderOpen, color: 'text-[#F5C451]' },
  file: { Icon: FileText, color: 'text-[#A9B8FF]' },
  code: { Icon: Code2, color: 'text-[#FFB067]' },
  filter: { Icon: Filter, color: 'text-[#7FB2FF]' },
  branch: { Icon: GitBranch, color: 'text-[#5FD39A]' },
  sheet: { Icon: Table2, color: 'text-[#4CCB7F]' },
  mail: { Icon: Mail, color: 'text-[#FF8A80]' },
  merge: { Icon: Merge, color: 'text-[#6FD6E8]' },
  server: { Icon: Server, color: 'text-[#8FA8FF]' },
  wait: { Icon: Hourglass, color: 'text-[#F29BB5]' },
}

const ROW_H = 92
const ICON = 48
const STEP_MS = 1500

const xOf = (n: FlowNode) => ((n.col + 0.5) / CANVAS_COLS) * 100
const yOf = (n: FlowNode) => n.row * ROW_H + ICON / 2 + 4

function edgePath(a: FlowNode, b: FlowNode) {
  const [x1, y1, x2, y2] = [xOf(a), yOf(a), xOf(b), yOf(b)]
  const mid = (x1 + x2) / 2
  return `M${x1} ${y1} C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}`
}

type LaneProps = { lane: Lane; active: string; done: Set<string>; onPick: (id: string) => void }

function NodeIcon({ node, active, done }: { node: FlowNode; active: boolean; done: boolean }) {
  const { Icon, color } = KIND[node.kind]
  return (
    <span
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border bg-[#2A2C34] transition-[border-color,box-shadow] duration-300 ${
        active ? 'border-[#7AA2FF] shadow-[0_0_0_3px_rgba(122,162,255,0.28)]' : done ? 'border-[#4CCB7F]' : 'border-[#4A4D59] group-hover:border-[#8A8FA0]'
      }`}
    >
      <Icon size={20} className={color} aria-hidden />
    </span>
  )
}

function LaneHead({ lane }: { lane: Lane }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <h4 className="rounded bg-[#7A4210] px-2 py-1 !font-sans text-[12.5px] font-semibold !tracking-normal !text-white">{lane.title}</h4>
      <span className="font-mono text-[11.5px] text-[#B4B8C5]">{lane.time}</span>
    </div>
  )
}

/** Wide screens: one lane laid out left to right, like the real canvas. */
function WideLane({ lane, active, done, onPick }: LaneProps) {
  const byId = Object.fromEntries(lane.nodes.map((n) => [n.id, n]))
  const height = lane.rows * ROW_H
  return (
    <div className="relative mt-3" style={{ height }}>
      <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden>
        {lane.edges.map(([a, b]) => {
          const lit = done.has(a) && (done.has(b) || active === b)
          return (
            <path
              key={a + b}
              d={edgePath(byId[a], byId[b])}
              fill="none"
              stroke={lit ? '#4CCB7F' : '#5B5F6D'}
              strokeWidth={1.5}
              vectorEffect="non-scaling-stroke"
              className="transition-[stroke] duration-300"
            />
          )
        })}
      </svg>
      {lane.nodes.map((n) => (
        <button
          key={n.id}
          type="button"
          onClick={() => onPick(n.id)}
          aria-pressed={active === n.id}
          className="group absolute flex -translate-x-1/2 flex-col items-center gap-1.5 pt-1"
          style={{ left: `${xOf(n)}%`, top: n.row * ROW_H, width: `${100 / CANVAS_COLS}%` }}
        >
          <NodeIcon node={n} active={active === n.id} done={done.has(n.id)} />
          <span className="px-0.5 text-center text-[11.5px] font-medium leading-tight text-[#E4E6ED]">{n.label}</span>
        </button>
      ))}
    </div>
  )
}

/** Phones and tablets: the same lane as a wrapped grid of steps. */
function CompactLane({ lane, active, done, onPick }: LaneProps) {
  return (
    <ol className="mt-3 grid grid-cols-3 gap-x-1 gap-y-3 sm:grid-cols-6">
      {lane.nodes.map((n) => (
        <li key={n.id}>
          <button type="button" onClick={() => onPick(n.id)} aria-pressed={active === n.id} className="group flex w-full flex-col items-center gap-1.5">
            <NodeIcon node={n} active={active === n.id} done={done.has(n.id)} />
            <span className="text-center text-[12px] font-medium leading-tight text-[#E4E6ED]">{n.label}</span>
          </button>
        </li>
      ))}
    </ol>
  )
}

const WIDE = '(min-width: 1024px)'
function useWide() {
  const [wide, setWide] = useState(() => window.matchMedia(WIDE).matches)
  useEffect(() => {
    const mq = window.matchMedia(WIDE)
    const on = () => setWide(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return wide
}

export default function WorkflowCanvas() {
  const wide = useWide()
  const [active, setActive] = useState('b4')
  // Position on the sample order's path, or null when the reader is browsing steps.
  const [step, setStep] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!playing || step === null) return
    const timer = window.setTimeout(() => {
      if (step >= ORDER_PATH.length - 1) {
        setPlaying(false)
        return
      }
      setStep(step + 1)
      setActive(ORDER_PATH[step + 1])
    }, STEP_MS)
    return () => window.clearTimeout(timer)
  }, [playing, step])

  // Compact layout: the lanes stack taller than the screen, so bring each one into view as the order reaches it.
  const activeLane = LANES.find((l) => l.nodes.some((n) => n.id === active))!.id
  useEffect(() => {
    if (!playing || wide) return
    root.current?.querySelector(`[data-lane="${activeLane}"]`)?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, [playing, wide, activeLane])

  const finished = step === ORDER_PATH.length - 1 && !playing
  const done = new Set(step === null ? [] : ORDER_PATH.slice(0, finished ? step + 1 : step))

  const toggle = () => {
    if (playing) return setPlaying(false)
    if (step === null || finished) {
      setStep(0)
      setActive(ORDER_PATH[0])
    } else {
      setActive(ORDER_PATH[step])
    }
    setPlaying(true)
  }
  const pick = (id: string) => {
    setPlaying(false)
    setActive(id)
  }

  const lane = LANES.find((l) => l.nodes.some((n) => n.id === active))!
  const node = lane.nodes.find((n) => n.id === active)!
  const LaneView = wide ? WideLane : CompactLane

  return (
    <div ref={root} className="overflow-clip rounded-2xl border border-[#34363F] bg-[#17181D]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#34363F] px-4 py-3 sm:px-5">
        <p className="text-[14px] font-medium text-[#E4E6ED]">Delivery automation, one location</p>
        <button
          type="button"
          onClick={toggle}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#7AA2FF] px-4 text-[14px] font-semibold text-[#080D24] transition-colors hover:bg-[#A2BFFF]"
        >
          {playing ? <Pause size={15} aria-hidden /> : <Play size={15} aria-hidden />}
          {playing ? 'Pause' : finished ? 'Replay the sample order' : step === null ? 'Follow a sample order' : 'Continue'}
        </button>
      </div>

      <div
        className="space-y-7 px-4 py-5 sm:px-5"
        style={{ backgroundImage: 'radial-gradient(#2C2E37 1px, transparent 1px)', backgroundSize: '18px 18px' }}
      >
        {LANES.map((l) => (
          <div key={l.id} data-lane={l.id} className="scroll-mt-[132px]">
            <LaneHead lane={l} />
            <LaneView lane={l} active={active} done={done} onPick={pick} />
          </div>
        ))}
      </div>

      <div className="sticky bottom-0 grid gap-x-8 gap-y-3 border-t border-[#34363F] bg-[#1F2027] px-4 py-4 sm:px-5 lg:static lg:min-h-[112px] lg:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <p className="text-[15.5px] font-semibold text-white">{node.label}</p>
          <p className="mt-1 max-w-[62ch] text-[14.5px] leading-relaxed text-[#C3C7D3]">{node.detail}</p>
        </div>
        <div>
          <p className="text-[12.5px] text-[#9DA2B2]">Sample order</p>
          <p className="mt-1 font-mono text-[13px] text-[#8FE0B0]">{node.sample}</p>
        </div>
      </div>
    </div>
  )
}
