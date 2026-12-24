import { motion } from 'framer-motion'
import { FileText, ShieldCheck, Voicemail } from 'lucide-react'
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
              <span className="flex h-5 w-5 items-center justify-center rounded bg-teal font-display text-[10px] font-bold text-on-teal" aria-hidden>A</span>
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

