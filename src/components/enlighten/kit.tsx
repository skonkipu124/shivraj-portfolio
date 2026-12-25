import { CalendarDays } from 'lucide-react'
import { useId, type ReactNode, type Ref } from 'react'
import { GRADIENT } from './tokens'

/* EnlightenME's parts. Colors and type come from the --en-* variables, so a style change never touches this file. */

const FOCUS = 'focus-visible:outline-[color:var(--en-accent)]'

export function PillButton({ children, onClick, pulse, className = '', ref }: { children: ReactNode; onClick?: () => void; pulse?: boolean; className?: string; ref?: Ref<HTMLButtonElement> }) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      className={`relative inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 text-[14px] font-bold transition-[filter] hover:brightness-110 ${FOCUS} ${className}`}
      style={{ background: GRADIENT, color: 'var(--en-onAccent)' }}
    >
      {pulse && <span className="absolute inset-0 animate-ping rounded-full opacity-30 motion-reduce:hidden" style={{ background: GRADIENT }} aria-hidden />}
      {children}
    </button>
  )
}

export function Bubble({ from, children }: { from: 'me' | 'buddy'; children: ReactNode }) {
  const me = from === 'me'
  return (
    <p className={`w-fit max-w-[85%] rounded-xl px-3 py-2 text-[13.5px] leading-snug ${me ? 'ml-auto' : ''}`} style={{ background: me ? 'var(--en-reply)' : 'var(--en-bubble)', color: me ? '#0E1322' : '#FFFFFF' }}>
      {children}
    </p>
  )
}

export function TraitSlider({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="flex justify-between text-[14px] font-semibold text-white">
        {label} <span className="font-normal text-white/70">{value}</span>
      </label>
      <input id={id} type="range" min={0} max={100} value={value} onChange={(e) => onChange(Number(e.target.value))} className={`block h-8 w-full cursor-pointer ${FOCUS}`} style={{ accentColor: 'var(--en-accent)' }} />
    </div>
  )
}

export function ChatRow({ title, buddy, date, active, onClick }: { title: string; buddy: string; date: string; active: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick} className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-2 text-left ${active ? 'bg-white/15' : 'hover:bg-white/5'} ${FOCUS}`}>
      <span>
        <span className="block text-[14px] font-semibold leading-snug" style={{ color: 'var(--en-accent)' }}>{title}</span>
        <span className="text-[12px] text-white/75">{buddy}</span>
      </span>
      <span className="shrink-0 text-[12px] text-white/75">{date}</span>
    </button>
  )
}

export function MentorCard({ name, job }: { name: string; job: string }) {
  return (
    <div className="rounded-2xl p-[1.5px]" style={{ background: GRADIENT }}>
      <div className="flex items-center justify-between gap-3 rounded-[14.5px] px-4 py-3" style={{ background: 'var(--en-sheet)' }}>
        <span>
          <span className="block text-[15px] font-semibold leading-snug" style={{ color: 'var(--en-accent)' }}>{name}</span>
          <span className="text-[13px] text-white/75">{job}</span>
        </span>
        <CalendarDays size={22} style={{ color: 'var(--en-accent)' }} aria-hidden />
      </div>
    </div>
  )
}
