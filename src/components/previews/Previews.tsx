import { motion } from 'framer-motion'
import { AlertTriangle, FileText, ShieldCheck, Truck, Voicemail, Workflow } from 'lucide-react'
import { useState } from 'react'
import { EASE } from '../../lib/motion'
import BrowserFrame from '../BrowserFrame'

/* Compact, coded product previews for the Home cards. All data is synthetic. */

const Row = ({ w, tone = 'bg-line' }: { w: string; tone?: string }) => <span className={`block h-2 rounded-full ${tone}`} style={{ width: w }} />

export function AuthcarePreview() {
  const [peek, setPeek] = useState(false)
  const items = [
    { Icon: ShieldCheck, name: 'Maya Lin', sub: 'PA · Humira 40mg · Info requested', urgent: true },
    { Icon: Voicemail, name: 'Maya Lin', sub: 'Voicemail · Dr. Patel’s office' },
    { Icon: FileText, name: 'Daniel Cho', sub: 'Fax · New Rx · 2 pages' },
    { Icon: ShieldCheck, name: 'Priya Raman', sub: 'PA · Ozempic 0.5mg · Payer review' },
  ]
  return (
    <BrowserFrame title="Authcare Companion · Prototype">
      <div
        className="relative h-[320px] bg-well sm:h-[380px]"
      >
        {/* dispensing screen beneath */}
        <div className="grid h-full grid-cols-2 gap-3 p-4" aria-hidden>
          <div className="space-y-3 rounded-lg border border-line bg-surface p-3">
            <p className="font-mono text-[9.5px] font-semibold uppercase tracking-label text-teal">Patient</p>
            <p className="text-[13px] font-semibold text-ink">Maya Lin</p>
            <p className="font-mono text-[10.5px] text-muted">DOB 04/12/1984</p>
            <Row w="80%" /> <Row w="60%" /> <Row w="70%" />
          </div>
          <div className="space-y-3 rounded-lg border border-line bg-surface p-3">
            <p className="font-mono text-[9.5px] font-semibold uppercase tracking-label text-teal">Rx #884920</p>
            <p className="text-[13px] font-semibold text-ink">Humira 40mg/0.4mL</p>
            <Row w="75%" /> <Row w="50%" />
            <p className="rounded border border-danger-line bg-danger-tint px-2 py-1 text-[10.5px] font-medium text-danger">Rejected · 75 — PA Required</p>
          </div>
        </div>
        {/* docked panel */}
        <motion.div
          animate={{ opacity: peek ? 0.25 : 1 }}
          transition={{ duration: 0.3, ease: EASE }}
          className="absolute bottom-3 right-3 top-3 w-[56%] max-w-[250px] overflow-hidden rounded-xl border border-line bg-surface shadow-[0_12px_28px_-14px_rgba(17,24,39,0.3)]"
        >
          <div className="flex items-center justify-between border-b border-line px-3 py-2">
            <span className="flex items-center gap-1.5">
              <span className="flex h-5 w-5 items-center justify-center rounded bg-teal font-display text-[10px] font-bold text-on-teal">A</span>
              <span className="font-display text-[12.5px] font-bold text-ink">Authcare</span>
            </span>
            <button
              onMouseEnter={() => setPeek(true)}
              onMouseLeave={() => setPeek(false)}
              onFocus={() => setPeek(true)}
              onBlur={() => setPeek(false)}
              className="rounded border border-line px-1.5 py-0.5 font-mono text-[9.5px] text-muted hover:border-teal hover:text-teal"
              aria-label="Hover to preview Alt-key transparency peek"
            >
              ALT · PEEK
            </button>
          </div>
          <ul className="space-y-1.5 bg-subtle/60 p-2">
            {items.map((it, i) => (
              <li key={i} className="flex items-center gap-2 rounded-md border border-line bg-surface p-2 transition-colors duration-200 hover:border-teal">
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded ${it.urgent ? 'bg-warn-tint text-warn' : 'bg-teal-tint text-teal'}`}>
                  <it.Icon size={12} aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[11.5px] font-semibold text-ink">{it.name}</span>
                  <span className="block truncate text-[10.5px] text-muted">{it.sub}</span>
                </span>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </BrowserFrame>
  )
}

export function PharmacyPreview() {
  const stages = [
    { Icon: FileText, name: 'Nimble', n: '142' },
    { Icon: Workflow, name: 'n8n', n: '138 ✓' },
    { Icon: Truck, name: 'Falcon', n: '138' },
  ]
  const rows = [
    { id: 'DLV-20417', issue: 'Address / ZIP mismatch', conf: '62%', sev: 'bg-danger' },
    { id: 'DLV-20422', issue: 'Missing Rx number', conf: '0%', sev: 'bg-danger' },
    { id: 'DLV-20431', issue: 'Low-confidence unit #', conf: '71%', sev: 'bg-warn' },
  ]
  return (
    <BrowserFrame title="Ops Console · Delivery & Supply Pipeline">
      <div className="h-[320px] space-y-3 bg-well p-4 sm:h-[380px]">
        <div className="flex items-center gap-2">
          {stages.map((s, i) => (
            <div key={s.name} className="flex flex-1 items-center gap-2">
              <div className="flex flex-1 items-center gap-2 rounded-lg border border-line bg-surface px-2.5 py-2">
                <s.Icon size={14} className="shrink-0 text-teal" aria-hidden />
                <span className="min-w-0">
                  <span className="block truncate text-[11.5px] font-semibold text-ink">{s.name}</span>
                  <span className="block font-mono text-[10px] text-teal">{s.n}</span>
                </span>
              </div>
              {i < 2 && <span className="h-px w-3 shrink-0 bg-line-strong" aria-hidden />}
            </div>
          ))}
        </div>
        <div className="rounded-lg border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line px-3 py-2">
            <span className="flex items-center gap-1.5 text-[11.5px] font-semibold text-ink">
              <AlertTriangle size={12} className="text-warn" aria-hidden /> Exceptions for review
            </span>
            <span className="font-mono text-[9.5px] uppercase tracking-label text-muted">Threshold 90%</span>
          </div>
          <ul>
            {rows.map((r) => (
              <li key={r.id} className="flex items-center gap-2.5 border-b border-line px-3 py-2 last:border-0 transition-colors hover:bg-teal-tint">
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${r.sev}`} aria-hidden />
                <span className="font-mono text-[10.5px] text-ink">{r.id}</span>
                <span className="min-w-0 flex-1 truncate text-[11.5px] text-body">{r.issue}</span>
                <span className="font-mono text-[10.5px] text-danger">{r.conf}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex items-center justify-between rounded-lg border border-line bg-surface px-3 py-2">
          <span className="text-[11.5px] text-ink">Pen needles 32G · Gaithersburg</span>
          <span className="flex items-center gap-2">
            <span className="relative h-1.5 w-16 rounded-full bg-subtle">
              <span className="absolute inset-y-0 left-0 w-[15%] rounded-full bg-warn" />
            </span>
            <span className="font-mono text-[10px] font-semibold text-warn">REORDER</span>
          </span>
        </div>
      </div>
    </BrowserFrame>
  )
}

export function EnlightenPreview() {
  const avatars = ['D', 'M', 'A', 'J', 'R', 'K']
  const [av, setAv] = useState(0)
  const [empathy, setEmpathy] = useState(70)
  const reply =
    empathy > 60
      ? 'I’m really sorry that happened. I’m here, take your time.'
      : empathy > 30
        ? 'That sounds hard. Want to talk through what happened?'
        : 'Okay. What do you want to do next?'
  return (
    <BrowserFrame title="EnlightenME · Build your AI buddy">
      <div className="flex h-[320px] items-center justify-center bg-[#0E1322] p-4 sm:h-[380px]">
        <div className="w-full max-w-[340px] rounded-xl border border-white/10 bg-[#161C2E] p-4 text-white">
          <p className="text-[11px] text-white/60">Choose your buddy</p>
          <div className="mt-2 flex gap-1.5">
            {avatars.map((a, i) => (
              <button
                key={i}
                onClick={() => setAv(i)}
                aria-pressed={av === i}
                aria-label={`Avatar ${i + 1}`}
                className={`flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#F59E0B] to-[#F472B6] text-[11px] font-bold text-[#0E1322] transition ${av === i ? 'ring-2 ring-[#C4A5FF] ring-offset-2 ring-offset-[#161C2E]' : 'opacity-60'}`}
              >
                {a}
              </button>
            ))}
          </div>
          <label className="mt-3 block text-[11px] text-white/60" htmlFor="en-prev-empathy">
            Empathy <span className="text-white/90">{empathy}</span>
          </label>
          <input
            id="en-prev-empathy"
            type="range"
            min={0}
            max={100}
            value={empathy}
            onChange={(e) => setEmpathy(+e.target.value)}
            className="mt-1 w-full accent-[#C4A5FF]"
          />
          <div className="mt-3 space-y-1.5 text-[11.5px]">
            <p className="ml-auto w-fit max-w-[85%] rounded-lg bg-white/90 px-2.5 py-1.5 text-[#0E1322]">I got bullied in class today.</p>
            <motion.p
              key={reply}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="w-fit max-w-[85%] rounded-lg bg-[#4F46E5] px-2.5 py-1.5"
            >
              {reply}
            </motion.p>
          </div>
          <p className="mt-3 text-center font-mono text-[9.5px] uppercase tracking-label text-white/50">Danny · your AI buddy · Sample</p>
        </div>
      </div>
    </BrowserFrame>
  )
}
