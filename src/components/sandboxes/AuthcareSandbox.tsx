import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ChevronRight,
  Eye,
  FileText,
  PanelLeft,
  PanelRight,
  ShieldCheck,
  Voicemail,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { EASE } from '../../lib/motion'
import BrowserFrame from '../BrowserFrame'
import { INBOX, PATIENTS, STAGES, type InboxItem, type Kind } from './authcareData'

const KIND_META: Record<Kind, { label: string; Icon: typeof FileText }> = {
  fax: { label: 'Fax', Icon: FileText },
  voicemail: { label: 'Voicemail', Icon: Voicemail },
  pa: { label: 'Prior Auth', Icon: ShieldCheck },
}

type Filter = 'all' | Kind
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'fax', label: 'Fax' },
  { id: 'voicemail', label: 'Voicemail' },
  { id: 'pa', label: 'Prior Auth' },
]

function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T
  onChange: (v: T) => void
  options: { id: T; label: string; Icon?: typeof FileText }[]
  label: string
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-full border border-line bg-surface p-1">
      {options.map((o) => {
        const on = value === o.id
        return (
          <button
            key={o.id}
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.id)}
            className={`relative inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors duration-200 ${
              on ? 'text-on-teal' : 'text-body hover:text-ink'
            }`}
          >
            {on && (
              <motion.span
                layoutId={`seg-${label}`}
                className="absolute inset-0 rounded-full bg-teal"
                transition={{ duration: 0.3, ease: EASE }}
              />
            )}
            <span className="relative inline-flex items-center gap-1.5">
              {o.Icon && <o.Icon size={15} aria-hidden />}
              {o.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}

function Field({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <div className="min-w-0">
      <p className="font-mono text-[10px] uppercase tracking-label text-muted">{k}</p>
      <p className={`truncate text-[13px] ${strong ? 'font-semibold text-ink' : 'text-ink'}`}>{v}</p>
    </div>
  )
}

/** Simulated dispensing-system Rx entry screen that sits underneath the companion panel. */
function RxScreen({ patientKey }: { patientKey: keyof typeof PATIENTS }) {
  const p = PATIENTS[patientKey]
  return (
    <div className="flex h-full flex-col bg-well text-[13px]">
      <div className="flex items-center justify-between border-b border-line bg-surface px-4 py-2">
        <p className="font-mono text-[10.5px] font-semibold uppercase tracking-label text-ink">Rx Entry · Dispensing System</p>
        <p className="font-mono text-[10px] text-muted">Station 02 · Simulated</p>
      </div>
      <div className="grid flex-1 grid-cols-2 gap-3 p-4">
        <div className="space-y-3 rounded-lg border border-line bg-surface p-3">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-label text-teal">Patient</p>
          <Field k="Name" v={p.name} strong />
          <Field k="DOB" v={p.dob} />
          <Field k="Plan" v={p.plan} />
          <Field k="Allergies" v="NKDA" />
          <div className="h-px bg-line" />
          <Field k="Prescriber" v={p.prescriber} />
          <Field k="NPI" v="1XXXXXXXX9" />
        </div>
        <div className="space-y-3 rounded-lg border border-line bg-surface p-3">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-label text-teal">Prescription</p>
          <Field k="Rx #" v={p.rx} strong />
          <Field k="Drug" v={p.drug} strong />
          <Field k="Qty / Days" v={p.qty} />
          <Field k="Sig" v={p.sig} />
          <div className="h-px bg-line" />
          <div
            className={`rounded-md border px-2 py-1.5 text-[12px] font-medium ${
              p.claim.ok ? 'border-teal-line bg-teal-tint text-teal' : 'border-danger-line bg-danger-tint text-danger'
            }`}
          >
            {p.claim.text}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 border-t border-line bg-surface px-4 py-2 font-mono text-[10px] text-muted">
        <span className="rounded border border-line px-1.5 py-0.5">F2 Profile</span>
        <span className="rounded border border-line px-1.5 py-0.5">F7 DUR</span>
        <span className="rounded border border-line px-1.5 py-0.5">F12 Submit Claim</span>
      </div>
    </div>
  )
}

function StageTracker({ stage }: { stage: number }) {
  return (
    <ol className="space-y-0" aria-label="Prior authorization stages">
      {STAGES.map((s, i) => {
        const done = i < stage
        const current = i === stage
        return (
          <li key={s} className="relative flex gap-3 pb-3 last:pb-0">
            {i < STAGES.length - 1 && (
              <span
                className={`absolute left-[9px] top-5 h-[calc(100%-12px)] w-px ${done ? 'bg-teal' : 'bg-line'}`}
                aria-hidden
              />
            )}
            <span
              className={`relative z-[1] mt-0.5 flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
                done
                  ? 'border-teal bg-teal text-on-teal'
                  : current
                    ? 'border-teal bg-teal-tint text-teal'
                    : 'border-line bg-surface text-muted'
              }`}
            >
              {done ? <Check size={11} strokeWidth={3} /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
            </span>
            <span className={`text-[13px] ${current ? 'font-semibold text-ink' : done ? 'text-body' : 'text-muted'}`}>
              {s}
              {current && i === 4 && ' · Approved'}
              {current && i < 4 && <span className="ml-1.5 font-mono text-[10px] uppercase tracking-label text-teal">Now</span>}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

function ItemRow({ item, onOpen, stage }: { item: InboxItem; onOpen: () => void; stage?: number }) {
  const { Icon, label } = KIND_META[item.kind]
  const p = PATIENTS[item.patientKey]
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.3, ease: EASE }}
    >
      <button
        onClick={onOpen}
        className="group flex w-full items-start gap-2.5 rounded-lg border border-line bg-surface p-2.5 text-left transition-colors duration-200 hover:border-teal"
      >
        <span
          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${
            item.urgent ? 'bg-warn-tint text-warn' : 'bg-teal-tint text-teal'
          }`}
        >
          <Icon size={14} aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center justify-between gap-2">
            <span className="truncate text-[13px] font-semibold text-ink">{p.name}</span>
            {!item.title.startsWith(label) && <span className="sr-only">{label}</span>}
            {item.urgent && stage === 3 && (
              <span className="shrink-0 font-mono text-[9.5px] font-semibold uppercase tracking-label text-warn">Due today</span>
            )}
          </span>
          <span className="block truncate text-[12px] text-body">{item.title}</span>
          <span className="block truncate text-[11px] text-muted">{item.meta}</span>
        </span>
        <ChevronRight size={14} className="mt-2 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden />
      </button>
    </motion.li>
  )
}

export default function AuthcareSandbox() {
  const [dock, setDock] = useState<'left' | 'right'>('right')
  const [peekToggle, setPeekToggle] = useState(false)
  const [altHeld, setAltHeld] = useState(false)
  const [filter, setFilter] = useState<Filter>('all')
  const [openId, setOpenId] = useState<string | null>(null)
  const [stages, setStages] = useState<Record<string, number>>(() =>
    Object.fromEntries(INBOX.filter((i) => i.stage !== undefined).map((i) => [i.id, i.stage!])),
  )
  const rootRef = useRef<HTMLDivElement>(null)
  const peek = peekToggle || altHeld

  // Hold Alt while the pointer or focus is inside the sandbox to ghost the panel.
  useEffect(() => {
    const inside = () => rootRef.current?.matches(':hover, :focus-within') ?? false
    const down = (e: KeyboardEvent) => {
      if (e.key === 'Alt' && inside()) {
        e.preventDefault()
        setAltHeld(true)
      }
    }
    const up = (e: KeyboardEvent) => e.key === 'Alt' && setAltHeld(false)
    const blur = () => setAltHeld(false)
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
    }
  }, [])

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: INBOX.length, fax: 0, voicemail: 0, pa: 0 }
    INBOX.forEach((i) => c[i.kind]++)
    return c
  }, [])

  const list = INBOX.filter((i) => filter === 'all' || i.kind === filter)
  const open = INBOX.find((i) => i.id === openId) ?? null
  const screenPatient = open?.patientKey ?? 'maya'
  const related = open ? INBOX.filter((i) => i.patientKey === open.patientKey && i.id !== open.id) : []
  const paForPatient = open ? INBOX.find((i) => i.kind === 'pa' && i.patientKey === open.patientKey) ?? (open.stage !== undefined ? open : null) : null
  const stage = paForPatient ? stages[paForPatient.id] ?? paForPatient.stage ?? 0 : undefined

  const advance = () => {
    if (!paForPatient) return
    setStages((s) => ({ ...s, [paForPatient.id]: Math.min((s[paForPatient.id] ?? 0) + 1, 4) }))
  }

  return (
    <div ref={rootRef} className="card p-3 sm:p-5">
      {/* Controls */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Segmented
          label="Dock side"
          value={dock}
          onChange={setDock}
          options={[
            { id: 'left', label: 'Dock left', Icon: PanelLeft },
            { id: 'right', label: 'Dock right', Icon: PanelRight },
          ]}
        />
        <button
          onClick={() => setPeekToggle((v) => !v)}
          aria-pressed={peekToggle}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors duration-200 ${
            peek ? 'border-teal bg-teal-tint text-teal' : 'border-line bg-surface text-body hover:border-teal hover:text-teal'
          }`}
        >
          <Eye size={15} aria-hidden /> Alt-Key Peek {peek ? 'on' : 'off'}
        </button>
        <span className="hidden text-[13px] text-muted lg:inline">
          or hold <kbd className="rounded border border-line bg-subtle px-1.5 py-0.5 font-mono text-[11px] text-ink">Alt</kbd> while hovering
        </span>
      </div>

      <BrowserFrame title="Authcare Companion · over dispensing workstation" badge="Synthetic data">
        <div className="relative h-[560px] sm:h-[500px]">
          <RxScreen patientKey={screenPatient} />

          <LayoutGroup>
            <div
              className={`pointer-events-none absolute inset-0 flex p-2 sm:p-3 ${dock === 'left' ? 'justify-start' : 'justify-end'}`}
            >
              <motion.aside
                layout
                transition={{ layout: { duration: 0.45, ease: EASE }, opacity: { duration: 0.25, ease: EASE } }}
                animate={{ opacity: peek ? 0.25 : 1 }}
                aria-label="Authcare companion panel"
                className="pointer-events-auto flex h-full w-[84%] max-w-[310px] flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-[0_12px_32px_-16px_rgba(17,24,39,0.3)]"
              >
                <motion.div layout="position" className="flex items-center justify-between border-b border-line px-3 py-2.5">
                  <span className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-teal font-display text-[11px] font-bold text-on-teal" aria-hidden>
                      A
                    </span>
                    <span className="font-display text-[14px] font-bold text-ink">Authcare</span>
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-label text-muted">{INBOX.length} open</span>
                </motion.div>

                <AnimatePresence mode="wait" initial={false}>
                  {!open ? (
                    <motion.div
                      key="list"
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -8 }}
                      transition={{ duration: 0.3, ease: EASE }}
                      className="flex min-h-0 flex-1 flex-col"
                    >
                      <div className="flex flex-wrap gap-1 border-b border-line px-2 py-2" role="tablist" aria-label="Filter inbox">
                        {FILTERS.map((f) => (
                          <button
                            key={f.id}
                            role="tab"
                            aria-selected={filter === f.id}
                            onClick={() => setFilter(f.id)}
                            className={`inline-flex min-h-[32px] items-center gap-1 rounded-full px-2.5 text-[12px] font-medium transition-colors duration-200 ${
                              filter === f.id ? 'bg-ink text-canvas' : 'text-body hover:bg-subtle'
                            }`}
                          >
                            {f.label}
                            <span className={`font-mono text-[10px] ${filter === f.id ? 'text-canvas/70' : 'text-muted'}`}>
                              {counts[f.id]}
                            </span>
                          </button>
                        ))}
                      </div>
                      <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto bg-subtle/60 p-2">
                        <AnimatePresence initial={false} mode="popLayout">
                          {list.map((i) => (
                            <ItemRow key={i.id} item={i} stage={stages[i.id]} onOpen={() => setOpenId(i.id)} />
                          ))}
                        </AnimatePresence>
                      </ul>
                    </motion.div>
                  ) : (
                    <motion.div
                      key={open.id}
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 8 }}
                      transition={{ duration: 0.3, ease: EASE }}
                      className="min-h-0 flex-1 overflow-y-auto"
                    >
                      <div className="border-b border-line px-2 py-1.5">
                        <button
                          onClick={() => setOpenId(null)}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-full px-2 text-[12px] font-medium text-body hover:bg-subtle"
                        >
                          <ArrowLeft size={14} aria-hidden /> Inbox
                        </button>
                      </div>
                      <div className="space-y-4 p-3">
                        <div>
                          <p className="font-display text-[16px] font-bold text-ink">{PATIENTS[open.patientKey].name}</p>
                          <p className="font-mono text-[11px] text-muted">
                            DOB: {PATIENTS[open.patientKey].dob} · Rx #{PATIENTS[open.patientKey].rx}
                          </p>
                          <p className="mt-0.5 text-[13px] font-medium text-ink">{PATIENTS[open.patientKey].drug}</p>
                        </div>

                        <div className="rounded-lg border border-line bg-subtle/60 p-2.5">
                          <p className="font-mono text-[10px] uppercase tracking-label text-muted">{KIND_META[open.kind].label}</p>
                          <p className="mt-1 text-[12.5px] leading-snug text-ink">{open.summary}</p>
                        </div>

                        {stage !== undefined && paForPatient && (
                          <div>
                            <p className="mb-2 font-mono text-[10px] uppercase tracking-label text-muted">Prior auth status</p>
                            <StageTracker stage={stage} />
                            {stage < 4 && paForPatient.nextAction && (
                              <button
                                onClick={advance}
                                className="mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-full bg-teal px-3 text-[13px] font-semibold text-on-teal transition-colors hover:bg-teal-hover"
                              >
                                {stage === 3 ? paForPatient.nextAction : 'Advance to next stage'} <ChevronRight size={14} aria-hidden />
                              </button>
                            )}
                            {stage === 4 && (
                              <p className="mt-3 flex items-center gap-1.5 rounded-lg border border-teal-line bg-teal-tint px-2.5 py-2 text-[12.5px] font-medium text-teal">
                                <Check size={14} aria-hidden /> Determination received. Re-submit claim.
                              </p>
                            )}
                          </div>
                        )}

                        {stage === undefined && open.kind === 'fax' && (
                          <p className="flex items-start gap-1.5 rounded-lg border border-warn-line bg-warn-tint px-2.5 py-2 text-[12.5px] text-warn">
                            <AlertCircle size={14} className="mt-0.5 shrink-0" aria-hidden /> Matched on name + DOB. Verify before entry.
                          </p>
                        )}

                        {related.length > 0 && (
                          <div>
                            <p className="mb-1.5 font-mono text-[10px] uppercase tracking-label text-muted">Linked to this patient</p>
                            <ul className="space-y-1.5">
                              {related.map((r) => {
                                const { Icon } = KIND_META[r.kind]
                                return (
                                  <li key={r.id}>
                                    <button
                                      onClick={() => setOpenId(r.id)}
                                      className="flex min-h-[40px] w-full items-center gap-2 rounded-lg border border-line px-2.5 text-left text-[12.5px] text-ink hover:border-teal"
                                    >
                                      <Icon size={13} className="text-teal" aria-hidden />
                                      <span className="truncate">{r.title}</span>
                                    </button>
                                  </li>
                                )
                              })}
                            </ul>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.aside>
            </div>
          </LayoutGroup>
        </div>
      </BrowserFrame>
      <p className="mt-3 font-mono text-[11px] uppercase tracking-label text-muted">
        All names, dates of birth, and Rx numbers are synthetic.
      </p>
    </div>
  )
}
