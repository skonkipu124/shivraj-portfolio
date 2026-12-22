import { Bot, ChevronRight, Code2, KeyRound, Layers, PackageCheck, Repeat2, ShieldAlert } from 'lucide-react'
import type { CaseStudy } from '../../data/cases'
import { Reveal } from '../../lib/motion'
import { BeforeAfter, SectionHead } from '../case/CaseParts'
import CourierButtonDemo from './CourierButtonDemo'
import ReceiptParser from './ReceiptParser'
import WorkflowCanvas from './WorkflowCanvas'

export const AUTOMATION_SECTIONS = [
  { id: 'problem', n: '01', label: 'Problem' },
  { id: 'staff', n: '02', label: 'For the Staff' },
  { id: 'workflow', n: '03', label: 'The Workflow' },
  { id: 'receipt', n: '04', label: 'Reading Receipts' },
  { id: 'decisions', n: '05', label: 'Key Decisions' },
  { id: 'impact', n: '06', label: 'Impact & Takeaways' },
]

const PROBLEM_ICON = { 'Cognitive Load': Repeat2, 'System Fragmentation': Layers, 'Compliance / Error Risk': ShieldAlert }

const AI_TO_CODE = [
  { Icon: Bot, title: 'Prototype with AI', body: 'I put an AI step in the middle of the workflow and gave it dummy orders until the whole flow worked.' },
  { Icon: Code2, title: 'Turn it into code', body: 'Then I had the AI write JavaScript that does the same job: read the receipt, pick out the fields, split the address.' },
  { Icon: PackageCheck, title: 'Go live without AI', body: 'I replaced the AI step with that code before any real order went through. No patient data goes to an AI model.' },
]

/** Pharmacy delivery automation: problem, the canvas, the parsing step, then the decisions behind it. */
export default function AutomationBody({ c }: { c: CaseStudy }) {
  return (
    <>
      <section id="problem" className="page pt-16" style={{ scrollMarginTop: 130 }}>
        <SectionHead
          n="01"
          title="Every delivery was typed by hand"
          intro="The details were already on the Nimble receipt. Getting a delivery slip meant typing them again into a courier’s website, one order at a time."
        />
        <div className="grid gap-4 md:grid-cols-3">
          {c.problems.map((p, i) => {
            const Icon = PROBLEM_ICON[p.kind]
            return (
              <Reveal key={p.kind} delay={i * 0.06} className="card p-6">
                <Icon size={22} className="text-teal" aria-hidden />
                <h3 className="mt-4 text-[18px] font-semibold leading-snug">{p.title}</h3>
                <p className="mt-2 text-[15px]">{p.body}</p>
              </Reveal>
            )
          })}
        </div>
        <Reveal className="mt-4">
          <BeforeAfter c={c} labels={['Before', 'Now']} />
        </Reveal>
      </section>

      <section id="staff" className="page pt-20" style={{ scrollMarginTop: 130 }}>
        <SectionHead
          n="02"
          title="Two clicks for the staff"
          intro="A floating button in Chrome sits on top of Nimble. Staff choose the courier for each paid order, and one Run button handles all of them. If nobody presses it, the batch runs by itself at 2:00 PM."
        />
        <Reveal>
          <CourierButtonDemo />
        </Reveal>
        <p className="mt-3 text-[13.5px] text-muted">A simplified recreation. One of these receipts can’t be read, so you can see how that gets caught.</p>
      </section>

      <section id="workflow" className="page pt-20" style={{ scrollMarginTop: 130 }}>
        <SectionHead
          n="03"
          title="Four workflows, one closed loop"
          intro="Follow a sample order from receipt to completed task, or select any step to see what it does."
        />
        <Reveal>
          <WorkflowCanvas />
        </Reveal>
        <p className="mt-3 text-[13.5px] text-muted">Redrawn and simplified from the 47 nodes on the live n8n canvas. The order shown is invented.</p>
      </section>

      <section id="receipt" className="page pt-20" style={{ scrollMarginTop: 130 }}>
        <SectionHead
          n="04"
          title="The hardest part: teaching code to read"
          intro="AI could read a messy receipt with little prompting. Code had to be taught each case, like a mistyped address or a suite number on the wrong line, over many rounds. Here, “408” is a unit number with no “Apt” in front of it."
        />
        <Reveal>
          <ReceiptParser />
        </Reveal>
      </section>

      <section id="decisions" className="page pt-20" style={{ scrollMarginTop: 130 }}>
        <SectionHead n="05" title="AI to design it, code to run it" intro="AI made the workflow quick to work out. It didn’t need to see a real patient to do that." />
        <Reveal className="card p-6 sm:p-8">
          <ol className="grid gap-8 md:grid-cols-3">
            {AI_TO_CODE.map((s, i) => (
              <li key={s.title} className="relative">
                <s.Icon size={24} className="text-teal" aria-hidden />
                <h3 className="mt-3 text-[18px] font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-[15px]">{s.body}</p>
                {i < AI_TO_CODE.length - 1 && <ChevronRight size={20} className="absolute -right-6 top-0.5 hidden text-muted md:block" aria-hidden />}
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal className="card mt-4 grid items-center gap-6 p-6 sm:p-8 lg:grid-cols-2">
          <div>
            <h3 className="text-[22px] font-bold leading-tight">One design, four separate copies</h3>
            <p className="mt-2 text-[15.5px]">
              All four locations run the same pipeline, but I kept each one as its own copy with its own logins instead of merging them. One location’s access stays out of the others.
            </p>
          </div>
          <ul className="grid grid-cols-2 gap-2">
            {[1, 2, 3, 4].map((n) => (
              <li key={n} className="glass-inner flex items-center gap-3 rounded-xl border border-line bg-surface p-3.5">
                <KeyRound size={18} className="shrink-0 text-teal" aria-hidden />
                <span className="text-[14.5px] font-medium leading-tight text-ink">
                  Location {n}
                  <span className="block text-[13px] font-normal text-muted">Own logins</span>
                </span>
              </li>
            ))}
          </ul>
        </Reveal>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {c.executionNotes.map((n, i) => (
            <Reveal key={n.title} delay={i * 0.06}>
              <h3 className="text-[16.5px] font-semibold">{n.title}</h3>
              <p className="mt-1.5 text-[15px]">{n.body}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  )
}
