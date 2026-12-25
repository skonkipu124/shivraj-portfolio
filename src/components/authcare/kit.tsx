import '@fontsource/barlow-semi-condensed/latin-800.css'
import { ChevronDown, ChevronRight, CircleCheck, Lock, Search, TriangleAlert, type LucideIcon } from 'lucide-react'
import { createContext, useContext, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { TINTS, type Level, type Tint } from './tokens'

/*
 * AuthCare's own controls, ported from src/components/ui.jsx in its repository.
 * Every control reads its colors from the area it sits in, so none of them knows which area that is.
 */
const TintContext = createContext<Tint>(TINTS.patients)
const useTint = () => useContext(TintContext)

export function Area({ tint, children }: { tint: Tint; children: ReactNode }) {
  return <TintContext.Provider value={tint}>{children}</TintContext.Provider>
}

const FOCUS = 'focus-visible:outline-[#154665]'

export function Btn({ kind = 'secondary', icon: Icon, children, ...rest }: { kind?: 'primary' | 'secondary' | 'danger'; icon?: LucideIcon } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const t = useTint()
  const look = {
    primary: { background: t.accent, color: '#FFFFFF', borderColor: t.accent },
    secondary: { background: '#FFFFFF', color: t.text, borderColor: t.strong },
    danger: { background: '#FFFFFF', color: t.bad, borderColor: t.bad },
  }[kind]
  return (
    <button type="button" {...rest} style={look} className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-md border px-3 text-[14px] font-semibold leading-5 transition-[filter,transform] enabled:hover:brightness-95 enabled:active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-55 ${FOCUS}`}>
      {Icon && <Icon size={14} aria-hidden />}
      {children}
    </button>
  )
}

/** Dot plus words, so color never carries the meaning alone. */
export function Status({ level, children }: { level: Level; children: ReactNode }) {
  const t = useTint()
  return (
    <span className="inline-flex items-center gap-2 text-[13px] font-medium leading-[18px]" style={{ color: t[level] }}>
      <span className="h-[7px] w-[7px] shrink-0 rounded-full" style={{ background: t.edge[level] }} aria-hidden />
      {children}
    </span>
  )
}

export function PatientRow({ name, detail, level, status, next }: { name: string; detail: string; level: Level; status: string; next: string }) {
  const t = useTint()
  return (
    <div className="relative flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b py-2.5 pl-5 pr-2 text-[13px] leading-[18px]" style={{ borderColor: t.border, color: t.text2 }}>
      <span className="absolute bottom-2 left-1 top-2 w-[5px] rounded-[3px]" style={{ background: t.edge[level] }} aria-hidden />
      <span>
        <span className="block text-[14px] font-semibold" style={{ color: t.text }}>{name}</span>
        {detail}
      </span>
      <span className="sm:text-right">
        <Status level={level}>{status}</Status>
        <span className="block">{next}</span>
      </span>
    </div>
  )
}

const CRITERION = {
  met: { Icon: CircleCheck, bg: '#23967F', ink: '#FFFFFF', level: 'ok', word: 'Met' },
  missing: { Icon: TriangleAlert, bg: '#FDDDC6', ink: '#7A3608', level: 'gap', word: 'Not met' },
  locked: { Icon: Lock, bg: '#EFF1F2', ink: '#5D636B', level: 'plain', word: 'Locked' },
} as const

export function Criterion({ state, children }: { state: keyof typeof CRITERION; children: ReactNode }) {
  const t = useTint()
  const { Icon, bg, ink, level, word } = CRITERION[state]
  return (
    <div className="flex items-center gap-2.5 border-b py-2 text-[14px]" style={{ borderColor: t.border, color: t.text }}>
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px]" style={{ background: bg, color: ink }}>
        <Icon size={16} aria-hidden />
      </span>
      <span className="min-w-0 flex-1 font-medium leading-snug">{children}</span>
      <span className="text-[13px]" style={{ color: t[level] }}>{word}</span>
      <ChevronDown size={14} aria-hidden style={{ color: t.text2 }} />
    </div>
  )
}

export function Segmented({ label, options, value, onChange }: { label: string; options: readonly (readonly [string, string])[]; value: number; onChange: (i: number) => void }) {
  const t = useTint()
  return (
    <div role="group" aria-label={label} className="relative grid rounded-md border" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`, background: t.sub, borderColor: t.border }}>
      <span className="absolute inset-y-0 left-0 rounded-md border bg-white transition-transform duration-300 ease-calm motion-reduce:transition-none" style={{ width: `${100 / options.length}%`, transform: `translateX(${value * 100}%)`, borderColor: t.accent }} aria-hidden />
      {options.map(([a, b], i) => (
        <button key={a} type="button" aria-pressed={i === value} onClick={() => onChange(i)} className={`relative min-h-[48px] rounded-md px-2 text-[13px] leading-[18px] ${FOCUS}`} style={{ color: i === value ? t.accent : t.text2 }}>
          <span className="block font-semibold">{a}</span>
          {b}
        </button>
      ))}
    </div>
  )
}

export function SearchBox({ label }: { label: string }) {
  const t = useTint()
  return (
    <span className="flex h-10 items-center gap-2 rounded-md border bg-white px-2.5 focus-within:outline focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-[#154665]" style={{ borderColor: '#7D7E78' }}>
      <Search size={15} className="shrink-0" style={{ color: t.text2 }} aria-hidden />
      <input aria-label={label} placeholder={label} className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-[#62666D] sm:text-[14px]" style={{ color: t.text }} />
    </span>
  )
}

/** Opens the record or fax behind a fact. Shown here as a label, since there is nothing to open. */
export function SourceChip({ children }: { children: ReactNode }) {
  const t = useTint()
  return (
    <span className="inline-flex w-fit items-center gap-1 rounded border bg-white px-2 py-0.5 text-[13px] font-medium leading-[18px]" style={{ color: t.accent, borderColor: t.border }}>
      {children} <ChevronRight size={11} aria-hidden />
    </span>
  )
}

