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

/** Shortened from the live address step. */
const ADDRESS_RULE = `const labeled = /\\b(?:APT|SUITE|STE|UNIT)\\s+([A-Z0-9-]+)/i
const afterStreet = /(?:STREET|DRIVE|AVE|ROAD)\\s+(\\d+[A-Z]?)\\b/i

const match = line.match(labeled) ?? line.match(afterStreet)
// "200 SAMPLE DRIVE 408" → unit "408"`

/** Small line drawing of how pickups and deliveries move through a version of the workflow. */
function BranchSketch({ title, split = false }: { title: string; split?: boolean }) {
  const chip = 'relative rounded-lg border px-2.5 py-2 text-center text-[13px] font-medium'
  const on = `${chip} border-line-strong bg-surface text-ink`
  return (
    <figure>
      <figcaption className="text-[14.5px] font-semibold text-ink">{title}</figcaption>
      <div className="relative mt-3 grid grid-cols-[1fr_1fr_1fr] items-center gap-x-8 gap-y-3">
        <svg className="absolute inset-0 h-full w-full text-line-strong" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke="currentColor" aria-hidden>
          <path vectorEffect="non-scaling-stroke" strokeWidth={1.5} d="M20 50 H28 C34 50 32 22 38 22 M28 50 C34 50 32 78 38 78 M62 22 C68 22 66 50 72 50 H80" />
          {split && <path vectorEffect="non-scaling-stroke" strokeWidth={1.5} d="M62 78 C68 78 66 50 72 50" />}
        </svg>
        <span className={`${on} row-span-2`}>Orders</span>
        <span className={on}>Deliveries</span>
        <span className={`${on} row-span-2`}>{split ? 'Merge' : 'Courier'}</span>
        <span className={split ? on : `${chip} border-dashed border-line-strong bg-surface text-muted`}>{split ? 'Pickups' : 'Pickups stop'}</span>
      </div>
    </figure>
  )
}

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
          intro="A floating button from a Chrome extension sits on top of Nimble. Staff choose the courier for each paid order, and one Run button handles all of them. If nobody presses it, the batch runs by itself at 2:00 PM."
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
        <Reveal className="card mt-4 grid items-center gap-6 p-6 sm:p-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div>
            <h3 className="text-[20px] font-bold leading-tight">The rule that catches “Drive 408”</h3>
            <p className="mt-2 text-[15px]">
              It looks for “Apt”, “Suite” or “Unit” first. If there isn’t one, a number right after the street type is treated as the unit.
            </p>
          </div>
          <pre className="overflow-x-auto rounded-xl bg-[#17181D] p-4 font-mono text-[12.5px] leading-relaxed text-[#E4E6ED]" tabIndex={0} aria-label="Simplified JavaScript from the address step">
            <code>{ADDRESS_RULE}</code>
          </pre>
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

        <Reveal className="card mt-4 p-6 sm:p-8">
          <h3 className="text-[22px] font-bold leading-tight">Pickups leave early</h3>
          <p className="mt-2 max-w-read text-[15.5px]">
            In another version of the workflow, pickups and deliveries each had their own branch and met again at the end. In the live one, a pickup stops as soon as it’s recognized, so only deliveries reach the courier.
          </p>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <BranchSketch title="Two branches" split />
            <BranchSketch title="Live version" />
          </div>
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
