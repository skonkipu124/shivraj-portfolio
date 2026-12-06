import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, Check, CornerUpLeft, Database, FileText, Package, Truck, Workflow } from 'lucide-react'
import { useState } from 'react'
import { EASE } from '../../lib/motion'
import BrowserFrame from '../BrowserFrame'

// All records below are synthetic and anonymized.
type Status = 'review' | 'approved' | 'returned'
interface FieldCheck {
  field: string
  value: string
  confidence: number
  flag?: string
}
interface Exception {
  id: string
  site: string
  patient: string
  issue: string
  severity: 'high' | 'medium'
  minConf: number
  rule: string
  fields: FieldCheck[]
}

const THRESHOLD = 0.9

const EXCEPTIONS: Exception[] = [
  {
    id: 'DLV-20417',
    site: 'Gaithersburg',
    patient: 'R. Morales',
    issue: 'Address / ZIP mismatch',
    severity: 'high',
    minConf: 0.62,
    rule: 'ADDR-02 · ZIP does not match city after normalization',
    fields: [
      { field: 'Patient ID', value: 'PT-••••381', confidence: 0.99 },
      { field: 'Street', value: '1180 Quince Orchard Blvd Apt 3C', confidence: 0.94 },
      { field: 'City', value: 'Rockville', confidence: 0.88 },
      { field: 'ZIP', value: '20878', confidence: 0.62, flag: '20878 resolves to Gaithersburg, not Rockville' },
      { field: 'Rx #', value: '771204', confidence: 0.98 },
      { field: 'Signature req.', value: 'Yes', confidence: 0.97 },
    ],
  },
  {
    id: 'DLV-20422',
    site: 'Silver Spring',
    patient: 'T. Nguyen',
    issue: 'Missing Rx number',
    severity: 'high',
    minConf: 0,
    rule: 'RX-01 · Required field empty for controlled delivery',
    fields: [
      { field: 'Patient ID', value: 'PT-••••905', confidence: 0.99 },
      { field: 'Street', value: '8604 Second Ave', confidence: 0.96 },
      { field: 'City', value: 'Silver Spring', confidence: 0.97 },
      { field: 'ZIP', value: '20910', confidence: 0.98 },
      { field: 'Rx #', value: '—', confidence: 0, flag: 'Not found on page 2 of intake PDF' },
      { field: 'Signature req.', value: 'Yes', confidence: 0.95 },
    ],
  },
  {
    id: 'DLV-20431',
    site: 'Germantown',
    patient: 'A. Brooks',
    issue: 'Low-confidence unit number',
    severity: 'medium',
    minConf: 0.71,
    rule: 'OCR-04 · Character confidence below review threshold',
    fields: [
      { field: 'Patient ID', value: 'PT-••••217', confidence: 0.99 },
      { field: 'Street', value: '19900 Century Blvd Unit 1B?', confidence: 0.71, flag: '“1B” vs “18”: handwritten unit number' },
      { field: 'City', value: 'Germantown', confidence: 0.98 },
      { field: 'ZIP', value: '20874', confidence: 0.97 },
      { field: 'Rx #', value: '771233', confidence: 0.99 },
      { field: 'Signature req.', value: 'No', confidence: 0.93 },
    ],
  },
  {
    id: 'DLV-20436',
    site: 'Gaithersburg',
    patient: 'L. Haddad',
    issue: 'Possible duplicate delivery',
    severity: 'medium',
    minConf: 0.84,
    rule: 'DUP-01 · Same patient + Rx scheduled within 48h',
    fields: [
      { field: 'Patient ID', value: 'PT-••••644', confidence: 0.99 },
      { field: 'Street', value: '402 Muddy Branch Rd', confidence: 0.97 },
      { field: 'City', value: 'Gaithersburg', confidence: 0.99 },
      { field: 'ZIP', value: '20878', confidence: 0.98 },
      { field: 'Rx #', value: '771188', confidence: 0.84, flag: 'Also on manifest from yesterday 4:10 PM' },
      { field: 'Signature req.', value: 'Yes', confidence: 0.96 },
    ],
  },
]

const SUPPLY = [
  { item: 'Insulin pen needles 32G 4mm', site: 'Gaithersburg', onHand: 6, reorder: 10, par: 40, unit: 'boxes' },
  { item: 'Sharps containers 1 qt', site: 'Silver Spring', onHand: 3, reorder: 5, par: 20, unit: 'units' },
  { item: 'Blood glucose test strips', site: 'Germantown', onHand: 12, reorder: 15, par: 60, unit: 'boxes' },
  { item: 'Alcohol prep pads', site: 'Rockville', onHand: 18, reorder: 12, par: 50, unit: 'boxes' },
]

const STAGES = [
  { id: 'nimble', name: 'Nimble', sub: 'PDF delivery intake', Icon: FileText, count: '142 records' },
  { id: 'n8n', name: 'n8n Validation Engine', sub: 'Extract · normalize · check', Icon: Workflow, count: '138 passed · 4 flagged' },
  { id: 'out', name: 'Google Sheets / Falcon', sub: 'Tracking + shipping labels', Icon: Truck, count: '138 labels queued' },
] as const

const pct = (n: number) => `${Math.round(n * 100)}%`

function PipelineStrip({ active, onPick }: { active: string; onPick: (id: string) => void }) {
  return (
    <div className="grid gap-2 sm:grid-cols-[1fr_auto_1fr_auto_1fr] sm:items-stretch">
      {STAGES.map((s, i) => (
        <div key={s.id} className="contents">
          <button
            onClick={() => onPick(s.id)}
            aria-pressed={active === s.id}
            className={`flex min-h-[44px] items-start gap-3 rounded-lg border p-3 text-left transition-colors duration-200 ${
              active === s.id ? 'border-teal bg-teal-tint' : 'border-line bg-surface hover:border-teal'
            }`}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-surface text-teal ring-1 ring-line">
              <s.Icon size={16} aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold text-ink">{s.name}</span>
              <span className="block text-[12px] text-muted">{s.sub}</span>
              <span className="mt-1 block font-mono text-[10.5px] font-semibold uppercase tracking-label text-teal">{s.count}</span>
            </span>
          </button>
          {i < STAGES.length - 1 && (
            <div className="relative hidden w-10 items-center sm:flex" aria-hidden>
              <span className="h-px w-full bg-line" />
              <motion.span
                className="glow-dot absolute left-0 h-1.5 w-1.5 rounded-full bg-teal"
                animate={{ x: [0, 34], opacity: [0, 1, 0] }}
                transition={{ duration: 1.6, ease: 'easeInOut', repeat: Infinity, delay: i * 0.5 }}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

const STAGE_NOTES: Record<string, string> = {
  nimble: 'Delivery manifests from each location are captured as PDFs. Pages are split per record before extraction.',
  n8n: 'Each field is extracted with a confidence score, then checked: address normalization, required Rx fields, and duplicate detection. Anything under 90% goes to a person.',
  out: 'Only records that pass every rule are written to the tracking sheet and sent to Falcon for label creation, with minimum-necessary PHI.',
}

export default function PipelineExplorer() {
  const [tab, setTab] = useState<'exceptions' | 'supply'>('exceptions')
  const [stage, setStage] = useState('n8n')
  const [selected, setSelected] = useState(EXCEPTIONS[0].id)
  const [status, setStatus] = useState<Record<string, Status>>({})
  const sel = EXCEPTIONS.find((e) => e.id === selected)!
  const remaining = EXCEPTIONS.filter((e) => !status[e.id]).length

  return (
    <div className="card p-3 sm:p-5">
      <BrowserFrame title="Ops Console · Delivery & Supply Pipeline" badge="Synthetic data">
        <div className="space-y-4 bg-well p-3 sm:p-4">
          <PipelineStrip active={stage} onPick={setStage} />
          <AnimatePresence mode="wait">
            <motion.p
              key={stage}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="rounded-lg border border-line bg-surface px-3 py-2 text-[13px] text-body"
            >
              {STAGE_NOTES[stage]}
            </motion.p>
          </AnimatePresence>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div role="tablist" aria-label="Queue" className="inline-flex rounded-full border border-line bg-surface p-1">
              {(['exceptions', 'supply'] as const).map((t) => (
                <button
                  key={t}
                  role="tab"
                  aria-selected={tab === t}
                  onClick={() => setTab(t)}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors ${
                    tab === t ? 'bg-ink text-canvas' : 'text-body hover:text-ink'
                  }`}
                >
                  {t === 'exceptions' ? <AlertTriangle size={14} aria-hidden /> : <Package size={14} aria-hidden />}
                  {t === 'exceptions' ? `Delivery exceptions · ${remaining}` : `Supply alerts · ${SUPPLY.filter((s) => s.onHand <= s.reorder).length}`}
                </button>
              ))}
            </div>
            <span className="font-mono text-[10.5px] uppercase tracking-label text-muted">Review threshold · {pct(THRESHOLD)}</span>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {tab === 'exceptions' ? (
              <motion.div
                key="ex"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: EASE }}
                className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]"
              >
                <ul className="space-y-2" aria-label="Exception queue">
                  {EXCEPTIONS.map((e) => {
                    const st = status[e.id]
                    const on = e.id === selected
                    return (
                      <li key={e.id}>
                        <button
                          onClick={() => setSelected(e.id)}
                          aria-current={on}
                          className={`flex w-full min-h-[44px] items-center gap-3 rounded-lg border bg-surface p-3 text-left transition-colors duration-200 ${
                            on ? 'border-teal ring-1 ring-teal' : 'border-line hover:border-teal'
                          }`}
                        >
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full ${
                              st === 'approved' ? 'bg-teal' : st === 'returned' ? 'bg-muted' : e.severity === 'high' ? 'bg-danger' : 'bg-warn'
                            }`}
                            aria-hidden
                          />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[11px] font-semibold text-ink">{e.id}</span>
                              <span className="font-mono text-[10.5px] text-muted">{e.site}</span>
                            </span>
                            <span className="block truncate text-[13px] font-medium text-ink">{e.issue}</span>
                            <span className="block text-[12px] text-muted">
                              {e.patient} ·{' '}
                              {st ? (st === 'approved' ? 'Approved → label queued' : 'Returned to intake') : `lowest field ${pct(e.minConf)}`}
                            </span>
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={sel.id}
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -4 }}
                    transition={{ duration: 0.3, ease: EASE }}
                    className="rounded-lg border border-line bg-surface p-3 sm:p-4"
                    aria-live="polite"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-[10.5px] uppercase tracking-label text-muted">Inspector · {sel.id}</p>
                        <p className="text-[15px] font-semibold text-ink">{sel.issue}</p>
                      </div>
                      <Database size={16} className="mt-1 text-muted" aria-hidden />
                    </div>
                    <p className="mt-2 rounded-md bg-danger-tint px-2.5 py-1.5 font-mono text-[11px] text-danger">{sel.rule}</p>
                    <table className="mt-3 w-full text-[12.5px]">
                      <thead>
                        <tr className="text-left font-mono text-[10px] uppercase tracking-label text-muted">
                          <th className="pb-1.5 font-medium">Field</th>
                          <th className="pb-1.5 font-medium">Extracted</th>
                          <th className="pb-1.5 text-right font-medium">Conf.</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sel.fields.map((f) => {
                          const low = f.confidence < THRESHOLD
                          return (
                            <tr key={f.field} className="border-t border-line align-top">
                              <td className="py-1.5 pr-2 text-muted">{f.field}</td>
                              <td className={`py-1.5 pr-2 ${low ? 'font-semibold text-danger' : 'text-ink'}`}>
                                {f.value}
                                {f.flag && <span className="mt-0.5 block text-[11.5px] font-normal text-warn">{f.flag}</span>}
                              </td>
                              <td className="py-1.5 text-right font-mono">
                                <span className={low ? 'text-danger' : 'text-teal'}>{pct(f.confidence)}</span>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        onClick={() => setStatus((s) => ({ ...s, [sel.id]: 'approved' }))}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-teal px-3 text-[13px] font-semibold text-on-teal hover:bg-teal-hover"
                      >
                        <Check size={14} aria-hidden /> Verify &amp; generate label
                      </button>
                      <button
                        onClick={() => setStatus((s) => ({ ...s, [sel.id]: 'returned' }))}
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-line px-3 text-[13px] font-medium text-ink hover:border-teal"
                      >
                        <CornerUpLeft size={14} aria-hidden /> Return to intake
                      </button>
                    </div>
                    {status[sel.id] && (
                      <p className="mt-2 text-[12px] text-teal" role="status">
                        {status[sel.id] === 'approved' ? 'Verified. Row written to tracking sheet; Falcon label queued.' : 'Returned to site for correction.'}
                      </p>
                    )}
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            ) : (
              <motion.div
                key="sup"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: EASE }}
                className="overflow-x-auto rounded-lg border border-line bg-surface"
              >
                <table className="w-full min-w-[560px] text-[13px]">
                  <thead className="bg-subtle text-left font-mono text-[10px] uppercase tracking-label text-muted">
                    <tr>
                      <th className="px-3 py-2 font-medium">Item</th>
                      <th className="px-3 py-2 font-medium">Site</th>
                      <th className="px-3 py-2 font-medium">Stock vs. reorder point</th>
                      <th className="px-3 py-2 text-right font-medium">Suggested</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SUPPLY.map((s) => {
                      const low = s.onHand <= s.reorder
                      return (
                        <tr key={s.item} className="border-t border-line">
                          <td className="px-3 py-2.5 font-medium text-ink">{s.item}</td>
                          <td className="px-3 py-2.5 text-muted">{s.site}</td>
                          <td className="px-3 py-2.5">
                            <div className="flex items-center gap-2">
                              <div className="relative h-1.5 w-28 rounded-full bg-subtle">
                                <motion.div
                                  className={`absolute inset-y-0 left-0 rounded-full ${low ? 'bg-warn' : 'bg-teal'}`}
                                  initial={{ width: 0 }}
                                  animate={{ width: `${(s.onHand / s.par) * 100}%` }}
                                  transition={{ duration: 0.45, ease: EASE }}
                                />
                                <span className="absolute -top-0.5 h-2.5 w-px bg-ink" style={{ left: `${(s.reorder / s.par) * 100}%` }} />
                              </div>
                              <span className="whitespace-nowrap font-mono text-[11px] text-muted">
                                {s.onHand}/{s.reorder} {s.unit}
                              </span>
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono text-[12px]">
                            {low ? <span className="font-semibold text-warn">Order {s.par - s.onHand}</span> : <span className="text-muted">OK</span>}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </BrowserFrame>
      <p className="mt-3 font-mono text-[11px] uppercase tracking-label text-muted">
        Recreated with anonymized synthetic records. Counts are illustrative.
      </p>
    </div>
  )
}
