import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, Check, Eye, Film, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { SITE } from '../config'
import { EASE } from '../lib/motion'

type Demo = 'peek' | 'filter' | 'alert' | 'reel'
const TABS: { id: Demo; label: string }[] = [
  { id: 'peek', label: '1. Alt-Key Transparency Peek' },
  { id: 'filter', label: '2. Prior Auth Status Filter' },
  { id: 'alert', label: '3. Clinical Validation Alert' },
  { id: 'reel', label: 'UI Reel' },
]

function PeekDemo() {
  const [on, setOn] = useState(false)
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-4">
      <div className="relative h-[60%] w-full max-w-[440px] rounded-lg border border-line bg-surface p-3">
        <p className="font-mono text-[10px] uppercase tracking-label text-teal">Rx #884920 · Humira 40mg</p>
        <div className="mt-2 space-y-2" aria-hidden>
          <span className="block h-2 w-3/4 rounded-full bg-line" />
          <span className="block h-2 w-1/2 rounded-full bg-line" />
          <span className="block h-2 w-2/3 rounded-full bg-line" />
        </div>
        <p className="mt-3 text-[12px] font-medium text-danger">Rejected · 75 — PA Required</p>
        <motion.div
          animate={{ opacity: on ? 0.25 : 1 }}
          transition={{ duration: 0.3, ease: EASE }}
          className="absolute bottom-2 right-2 top-2 w-[48%] rounded-md border border-line bg-surface p-2 shadow-[0_10px_24px_-14px_rgba(17,24,39,0.35)]"
        >
          <p className="font-display text-[12px] font-bold text-ink">Side panel</p>
          <p className="mt-1 rounded bg-warn-tint px-1.5 py-1 text-[10.5px] text-warn">PA · Info requested</p>
          <p className="mt-1 rounded bg-teal-tint px-1.5 py-1 text-[10.5px] text-teal">Voicemail · Dr. Patel</p>
        </motion.div>
      </div>
      <button
        onMouseDown={() => setOn(true)}
        onMouseUp={() => setOn(false)}
        onMouseLeave={() => setOn(false)}
        onTouchStart={() => setOn(true)}
        onTouchEnd={() => setOn(false)}
        onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && setOn(true)}
        onKeyUp={() => setOn(false)}
        className="btn-secondary select-none !text-[14px]"
      >
        <Eye size={15} aria-hidden /> Press &amp; hold to peek
      </button>
    </div>
  )
}

const PAS = [
  { name: 'Maya Lin', drug: 'Humira 40mg', s: 'Info requested' },
  { name: 'Priya Raman', drug: 'Ozempic 0.5mg', s: 'Payer review' },
  { name: 'Jordan Alvarez', drug: 'Dupixent 300mg', s: 'Approved' },
  { name: 'Sam Whitaker', drug: 'Mounjaro 5mg', s: 'Payer review' },
  { name: 'Ana Ruiz', drug: 'Xarelto 20mg', s: 'Approved' },
]
function FilterDemo() {
  const [f, setF] = useState('All')
  const list = PAS.filter((p) => f === 'All' || p.s === f)
  return (
    <div className="flex h-full flex-col items-center justify-center p-4">
      <div className="w-full max-w-[440px]">
        <div className="mb-3 flex flex-wrap gap-1.5">
          {['All', 'Info requested', 'Payer review', 'Approved'].map((x) => (
            <button
              key={x}
              onClick={() => setF(x)}
              aria-pressed={f === x}
              className={`min-h-[36px] rounded-full px-3 text-[12.5px] font-medium transition-colors ${
                f === x ? 'bg-ink text-canvas' : 'border border-line bg-surface text-body hover:border-teal'
              }`}
            >
              {x}
            </button>
          ))}
        </div>
        <motion.ul layout className="space-y-1.5">
          <AnimatePresence initial={false} mode="popLayout">
            {list.map((p) => (
              <motion.li
                layout
                key={p.name}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="flex items-center justify-between rounded-lg border border-line bg-surface px-3 py-2"
              >
                <span className="text-[13px] font-medium text-ink">
                  {p.name} <span className="font-normal text-muted">· {p.drug}</span>
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-label ${
                    p.s === 'Approved' ? 'bg-teal-tint text-teal' : p.s === 'Info requested' ? 'bg-warn-tint text-warn' : 'bg-subtle text-body'
                  }`}
                >
                  {p.s}
                </span>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </div>
    </div>
  )
}

function AlertDemo() {
  const [days, setDays] = useState('84')
  const n = Number(days)
  const invalid = !Number.isFinite(n) || n <= 0 || n > 28
  return (
    <div className="flex h-full flex-col items-center justify-center p-4">
      <div className="w-full max-w-[440px] rounded-lg border border-line bg-surface p-4">
        <p className="font-mono text-[10px] uppercase tracking-label text-muted">Humira 40mg · Qty 2 pens · Every other week</p>
        <label className="mt-3 block text-[13px] font-medium text-ink">
          Days supply
          <input
            value={days}
            onChange={(e) => setDays(e.target.value.replace(/[^0-9]/g, ''))}
            inputMode="numeric"
            aria-invalid={invalid}
            aria-describedby="ds-msg"
            className={`mt-1 block h-11 w-full rounded-lg border px-3 text-[16px] transition-colors focus:outline-none ${
              invalid ? 'border-danger bg-danger-tint' : 'border-line focus:border-teal'
            }`}
          />
        </label>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            id="ds-msg"
            key={invalid ? 'bad' : 'ok'}
            role="status"
            initial={{ opacity: 0, y: -4, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -4, height: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className={`mt-2 flex items-start gap-1.5 overflow-hidden text-[12.5px] ${invalid ? 'text-danger' : 'text-teal'}`}
          >
            {invalid ? <AlertTriangle size={14} className="mt-0.5 shrink-0" aria-hidden /> : <Check size={14} className="mt-0.5 shrink-0" aria-hidden />}
            {invalid ? '2 pens every other week covers 28 days. Claim would reject for days-supply mismatch.' : 'Days supply matches quantity and sig.'}
          </motion.p>
        </AnimatePresence>
        <p className="mt-3 text-[12px] text-muted">Try 28 to clear the alert.</p>
      </div>
    </div>
  )
}

function ReelSlot() {
  if (SITE.reelVideoUrl) {
    return (
      <video className="h-full w-full object-cover" src={SITE.reelVideoUrl} autoPlay muted loop playsInline controls aria-label="15-second UI motion reel" />
    )
  }
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-dashed border-teal text-teal">
        <Film size={20} aria-hidden />
      </span>
      <p className="font-semibold text-ink">15-second UI reel slot</p>
      <p className="max-w-[40ch] text-[13.5px] text-muted">
        Ready for a recorded MP4/WebM or Lottie export. Set <code className="font-mono text-[12px] text-ink">reelVideoUrl</code> in{' '}
        <code className="font-mono text-[12px] text-ink">src/config.ts</code>.
      </p>
    </div>
  )
}

export default function MotionShowcase() {
  const [tab, setTab] = useState<Demo>('peek')
  return (
    <figure className="card overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h3 className="flex items-center gap-2 text-[18px] font-semibold">
          <ShieldCheck size={18} className="text-teal" aria-hidden /> Motion as Functional Clarity
        </h3>
        <span className="label hidden sm:inline">Live demo</span>
      </div>
      <div role="tablist" aria-label="Micro-interaction demos" className="flex gap-1 overflow-x-auto border-b border-line px-3 py-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`relative min-h-[44px] shrink-0 rounded-full px-3.5 text-[13px] font-medium transition-colors ${
              tab === t.id ? 'text-teal' : 'text-body hover:text-ink'
            }`}
          >
            {tab === t.id && (
              <motion.span layoutId="ms-tab" className="absolute inset-0 rounded-full border border-teal-line bg-teal-tint" transition={{ duration: 0.35, ease: EASE }} />
            )}
            <span className="relative">{t.label}</span>
          </button>
        ))}
      </div>
      <div className="relative aspect-video max-h-[max(300px,calc(100svh-340px))] min-h-[300px] w-full bg-well">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            role="tabpanel"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="absolute inset-0"
          >
            {tab === 'peek' && <PeekDemo />}
            {tab === 'filter' && <FilterDemo />}
            {tab === 'alert' && <AlertDemo />}
            {tab === 'reel' && <ReelSlot />}
          </motion.div>
        </AnimatePresence>
      </div>
      <figcaption className="border-t border-line px-5 py-4 text-[14px] italic text-muted">
        Subtle micro-interactions engineered in React, Framer, and Rive to guide clinician attention and confirm state changes without visual noise.
      </figcaption>
    </figure>
  )
}
