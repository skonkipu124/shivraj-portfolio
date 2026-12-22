import { motion } from 'framer-motion'
import { Code2, FileText, Mail, Merge, Server, ShieldCheck, Table2, Voicemail, type LucideIcon } from 'lucide-react'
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
        className="relative h-[280px] bg-well sm:h-[320px]"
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

const PIPELINE: { title: string; time: string; steps: { Icon: LucideIcon; name: string }[] }[] = [
  { title: 'Nimble to Falcon', time: 'One click', steps: [{ Icon: FileText, name: 'Receipt' }, { Icon: Code2, name: 'Pick out' }, { Icon: Table2, name: 'Sheet' }, { Icon: Mail, name: 'Courier' }] },
  { title: 'Tracking numbers', time: '4:05 PM', steps: [{ Icon: Mail, name: 'Report' }, { Icon: FileText, name: 'Read' }, { Icon: Table2, name: 'Match' }] },
  { title: 'Nimble completion', time: '6:30 PM', steps: [{ Icon: Table2, name: 'New rows' }, { Icon: Merge, name: 'Combine' }, { Icon: Server, name: 'Complete' }] },
]

export function PharmacyPreview() {
  return (
    <BrowserFrame title="n8n · Delivery automation">
      {/* n8n's dark canvas in both themes */}
      <div
        className="flex h-[280px] flex-col justify-between bg-[#17181D] px-4 py-3 sm:h-[320px]"
        style={{ backgroundImage: 'radial-gradient(#2C2E37 1px, transparent 1px)', backgroundSize: '16px 16px' }}
      >
        {PIPELINE.map((lane) => (
          <div key={lane.title}>
            <p className="flex items-center gap-2 text-[11px]">
              <span className="rounded bg-[#7A4210] px-1.5 py-0.5 font-semibold text-white">{lane.title}</span>
              <span className="font-mono text-[10.5px] text-[#B4B8C5]">{lane.time}</span>
            </p>
            <div className="mt-1 grid grid-cols-4 sm:mt-2">
              {lane.steps.map((s, i) => (
                <div key={s.name} className="relative flex flex-col items-center gap-0.5 sm:gap-1">
                  {i < lane.steps.length - 1 && <span className="absolute left-1/2 top-4 h-px w-full bg-[#5B5F6D]" aria-hidden />}
                  <span className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-[#4A4D59] bg-[#2A2C34] text-[#A9B8FF]">
                    <s.Icon size={16} aria-hidden />
                  </span>
                  <span className="text-[11px] leading-tight text-[#E4E6ED]">{s.name}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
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
      <div className="flex h-[280px] items-center justify-center bg-[#0E1322] p-4 sm:h-[320px]">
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
