import { AnimatePresence, m } from 'framer-motion'
import { ArrowLeft, ArrowUp, ChevronRight, Lock, ShieldCheck, TriangleAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import type { CaseStudy, FlowStep } from '../../data/cases'
import { glide, jumpTo } from '../../lib/jump'
import { EASE, Reveal } from '../../lib/motion'
import SlidingMark from '../SlidingMark'

export function SectionHead({ n, title, intro }: { n: string; title: string; intro?: string }) {
  return (
    <Reveal className="mb-8 max-w-[720px]">
      <p className="label text-teal">Section {n}</p>
      <h2 className="mt-2 text-[28px] font-bold leading-[1.15] sm:text-[34px]">{title}</h2>
      {intro && <p className="mt-3 max-w-read text-[16.5px]">{intro}</p>}
    </Reveal>
  )
}

export type NavSection = { id: string; n: string; label: string }

export function SubNav({ sections }: { sections: NavSection[] }) {
  const [active, setActive] = useState(sections[0].id)
  const navRef = useRef<HTMLElement>(null)
  // keep the active tab visible when the bar scrolls sideways on small screens
  useEffect(() => {
    const nav = navRef.current
    const link = nav?.querySelector<HTMLElement>(`a[href="#${active}"]`)
    if (nav && link) nav.scrollTo({ left: link.offsetLeft - 16, behavior: glide() })
  }, [active])
  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (vis[0]) setActive(vis[0].target.id)
      },
      { rootMargin: '-140px 0px -55% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [sections])

  return (
    <div className="sticky top-[68px] z-40 mt-10 border-y border-line bg-canvas/95 backdrop-blur-md">
      <div className="page flex items-center">
      <Link
        to="/"
        state={{ scrollTo: 'selected-work' }}
        className="mr-1 inline-flex min-h-[48px] shrink-0 items-center gap-1.5 border-r border-line pr-3 text-[14px] font-medium text-muted transition-colors hover:text-ink sm:mr-2 sm:pr-4"
        aria-label="Back to all work"
      >
        <ArrowLeft size={16} aria-hidden />
        <span className="hidden sm:inline">All work</span>
      </Link>
      <nav ref={navRef} className="relative flex min-w-0 flex-1 gap-1 overflow-x-auto" aria-label="Case study sections">
        {sections.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            onClick={(e) => {
              e.preventDefault()
              jumpTo(s.id)
            }}
            className={`relative inline-flex min-h-[48px] shrink-0 items-center gap-1.5 px-2.5 text-[14px] font-medium transition-colors duration-200 ${
              active === s.id ? 'text-ink' : 'text-muted hover:text-ink'
            }`}
            aria-current={active === s.id ? 'location' : undefined}
          >
            <span className="font-mono text-[11px] text-teal">{s.n}</span>
            {s.label}
            {active === s.id && (
              <SlidingMark id="subnav" className="glow-line absolute inset-x-2.5 bottom-0 h-[2px] bg-teal" />
            )}
          </a>
        ))}
      </nav>
      <button
        type="button"
        onClick={() => {
          document.getElementById('main')?.focus({ preventScroll: true })
          window.scrollTo({ top: 0, behavior: glide() })
        }}
        aria-label="Scroll to top"
        className="ml-1 inline-flex min-h-[48px] min-w-[44px] shrink-0 flex-col items-center justify-center gap-0.5 border-l border-line px-2 text-muted transition-colors hover:text-ink sm:border-l-0"
      >
        <ArrowUp size={16} aria-hidden />
        <span className="hidden whitespace-nowrap text-[10.5px] font-medium leading-none sm:inline">Scroll to top</span>
      </button>
      </div>
    </div>
  )
}

function Flow({ steps, mode }: { steps: FlowStep[]; mode: 'legacy' | 'redesigned' }) {
  return (
    <ol className="grid gap-3 md:grid-cols-5">
      {steps.map((s, i) => (
        <m.li
          key={s.title}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE, delay: i * 0.06 }}
          className={`glass-inner relative flex flex-col rounded-xl border bg-surface p-4 ${
            mode === 'legacy' ? 'border-dashed border-line-strong' : 'border-line'
          }`}
        >
          <span className={`font-mono text-[12px] font-semibold ${mode === 'legacy' ? 'text-muted' : 'text-teal'}`}>
            {String(i + 1).padStart(2, '0')}
          </span>
          <p className="mt-1 text-[14.5px] font-semibold leading-snug text-ink">{s.title}</p>
          <p className="mt-1 text-[13.5px] leading-snug text-body">{s.detail}</p>
          {s.pain && (
            <p className="mt-auto pt-3">
              <span className="inline-flex items-center gap-1 rounded-full bg-danger-tint px-2 py-0.5 text-[12px] font-medium text-danger">
                <TriangleAlert size={11} aria-hidden /> {s.pain}
              </span>
            </p>
          )}
          {i < steps.length - 1 && (
            <ChevronRight
              size={16}
              className="absolute -right-[13px] top-1/2 z-[1] hidden -translate-y-1/2 rounded-full bg-canvas text-muted md:block"
              aria-hidden
            />
          )}
        </m.li>
      ))}
    </ol>
  )
}

export function BeforeAfter({
  c,
  labels = ['Legacy Fragmented Flow', 'Redesigned Unified System'],
  notes,
  initial = 'redesigned',
}: {
  c: CaseStudy
  labels?: [string, string]
  notes?: [string, string]
  initial?: 'legacy' | 'redesigned'
}) {
  const [mode, setMode] = useState(initial)
  const id = useId()
  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    const to = ({ ArrowLeft: 'legacy', Home: 'legacy', ArrowRight: 'redesigned', End: 'redesigned' } as const)[e.key]
    if (!to) return
    e.preventDefault()
    setMode(to)
    e.currentTarget.querySelector<HTMLElement>(`[data-mode="${to}"]`)?.focus()
  }
  return (
    <div className="card p-4 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Workflow view" onKeyDown={onKey} className="glass-deep inline-flex rounded-full border border-line bg-subtle p-1">
          {(
            [
              ['legacy', labels[0]],
              ['redesigned', labels[1]],
            ] as const
          ).map(([m, label]) => (
            <button
              key={m}
              type="button"
              role="tab"
              id={`${id}-${m}`}
              data-mode={m}
              aria-selected={mode === m}
              aria-controls={`${id}-panel`}
              tabIndex={mode === m ? 0 : -1}
              onClick={() => setMode(m)}
              className={`relative inline-flex min-h-[44px] items-center rounded-full px-4 text-[14px] font-medium transition-colors duration-200 ${
                mode === m ? 'text-ink' : 'text-muted hover:text-ink'
              }`}
            >
              {mode === m && (
                <SlidingMark id="ba-pill" className="absolute inset-0 rounded-full border border-line bg-surface shadow-sm" />
              )}
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>
        <p className="text-[13px] text-muted">
          {mode === 'legacy' ? (notes?.[0] ?? `${c.legacy.filter((s) => s.pain).length} friction points across 5 steps`) : (notes?.[1] ?? 'Same job, one connected system')}
        </p>
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${mode}`}>
      <AnimatePresence mode="wait">
        <m.div key={mode} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease: EASE }}>
          <Flow steps={mode === 'legacy' ? c.legacy : c.redesigned} mode={mode} />
        </m.div>
      </AnimatePresence>
      </div>
    </div>
  )
}

export function Surface({
  c,
  labels = ['Above the surface', 'What the user sees on screen', 'Below the surface', 'Compliance & validation logic underneath'],
}: {
  c: CaseStudy
  labels?: [string, string, string, string]
}) {
  return (
    <Reveal className="glass mt-6 grid overflow-hidden rounded-2xl border border-line md:grid-cols-2">
      <div className="p-6">
        <p className="label flex items-center gap-2 text-ink">
          <ShieldCheck size={14} className="text-teal" aria-hidden /> {labels[0]}
        </p>
        <p className="mt-1 text-[13.5px] text-muted">{labels[1]}</p>
        <ul className="mt-4 space-y-2.5">
          {c.above.map((a) => (
            <li key={a} className="flex gap-2.5 text-[15px] text-ink">
              <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-teal" aria-hidden />
              {a}
            </li>
          ))}
        </ul>
      </div>
      <div className="glass-deep border-t border-line bg-subtle p-6 md:border-l md:border-t-0">
        <p className="label flex items-center gap-2 text-ink">
          <Lock size={14} className="text-teal" aria-hidden /> {labels[2]}
        </p>
        <p className="mt-1 text-[13.5px] text-muted">{labels[3]}</p>
        <ul className="mt-4 space-y-2.5">
          {c.below.map((b) => (
            <li key={b} className="flex gap-2.5 font-mono text-[13px] leading-relaxed text-body">
              <span className="mt-[2px] shrink-0 text-teal" aria-hidden>
                ›
              </span>
              {b}
            </li>
          ))}
        </ul>
      </div>
    </Reveal>
  )
}

