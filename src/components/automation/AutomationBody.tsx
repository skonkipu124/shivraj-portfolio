import { useEffect } from 'react'
import { Bot, ChevronRight, Clock, Code2, Keyboard, KeyRound, PackageCheck, Users } from 'lucide-react'
import realCanvas from '../../assets/pharmacy/n8n-real.webp'
import { LOCATIONS } from '../../data/automation'
import type { CaseStudy } from '../../data/cases'
import { Reveal } from '../../lib/motion'
import { BeforeAfter, SectionHead } from '../case/CaseParts'
import KeyDecisions from '../case/KeyDecisions'
import ZoomImage from '../ZoomImage'
import AutomationSystem from './AutomationSystem'
import CourierButtonDemo from './CourierButtonDemo'
import ReceiptParser from './ReceiptParser'
import StaffScreens from './StaffScreens'
import WorkflowCanvas from './WorkflowCanvas'

const CANVAS_ALT =
  'Screenshot of the n8n canvas: four rows of connected steps, with 28 steps in the first row, 13 in the second, 4 in the third and 2 in the last.'

export const SECTIONS = [
  { id: 'problem', n: '01', label: 'Problem' },
  { id: 'staff', n: '02', label: 'What Staff Do' },
  { id: 'workflow', n: '03', label: 'How It Works' },
  { id: 'receipt', n: '04', label: 'Reading Receipts' },
  { id: 'system', n: '05', label: 'Design System' },
  { id: 'decisions', n: '06', label: 'Decisions' },
  { id: 'impact', n: '07', label: 'Results' },
]

const PROBLEM_ICON = { 'Cognitive Load': Users, 'System Fragmentation': Clock, 'Compliance / Error Risk': Keyboard }

const AI_TO_CODE = [
  { Icon: Bot, title: 'Start with AI', body: 'I put an AI step in the workflow and tested it with made-up orders until everything worked.' },
  { Icon: Code2, title: 'Turn it into code', body: 'I asked the AI to write JavaScript that does the same job: read the receipt and pull out the details.' },
  { Icon: PackageCheck, title: 'Take the AI out', body: 'I replaced the AI step with that code before using real orders. No patient data goes to an AI model.' },
]

/** Shortened from the live address step. */
const ADDRESS_RULE = `const labeled = /\\b(?:APT|SUITE|STE|UNIT)\\s+([A-Z0-9-]+)/i
const afterStreet = /(?:STREET|DRIVE|AVE|ROAD)\\s+(\\d+[A-Z]?)\\b/i

const match = line.match(labeled) ?? line.match(afterStreet)
// "200 SAMPLE DRIVE 408" → unit "408"`

/** Pharmacy delivery automation: problem, the canvas, the parsing step, then the decisions behind it. */
export default function AutomationBody({ c }: { c: CaseStudy }) {
  // Page-level coral palette (see index.css); removed when leaving the case study.
  useEffect(() => {
    document.documentElement.classList.add('theme-automation')
    return () => document.documentElement.classList.remove('theme-automation')
  }, [])
  return (
    <>
      <div className="page pt-10">
        <Reveal className="card p-6 sm:p-8">
          <KeyDecisions c={c} />
        </Reveal>
      </div>

      <section id="problem" className="page pt-16" style={{ scrollMarginTop: 68 }}>
        <SectionHead
          n="01"
          title="Two people at each location typed every slip"
          intro="Every delivery needs a slip with the patient’s name and address. Those were already on the receipt from the pharmacy’s order system, but staff had to type them again on the courier’s website."
        />
        <div className="grid gap-4 md:grid-cols-3">
          {c.problems.map((p, i) => {
            const Icon = PROBLEM_ICON[p.kind]
            return (
              <Reveal key={p.kind} delay={i * 0.06} className="card p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-teal-line bg-teal-tint text-teal">
                  <Icon size={18} aria-hidden />
                </span>
                <p className="label mt-5">{p.label ?? p.kind}</p>
                <h3 className="mt-1.5 text-[18px] font-semibold leading-snug">{p.title}</h3>
                <p className="mt-2 text-[15px]">{p.body}</p>
              </Reveal>
            )
          })}
        </div>
        <Reveal className="mt-4">
          <BeforeAfter c={c} labels={['Before', 'Now']} notes={['Five steps for every order', 'One run for the whole day']} />
        </Reveal>
      </section>

      <section id="staff" className="page pt-20" style={{ scrollMarginTop: 68 }}>
        <SectionHead
          n="02"
          title="What the staff do now"
          intro="I added a button to the pharmacy’s order system with a Chrome extension. Staff click it to save each receipt, then press Run when they want the slips. If everyone is busy and forgets, it runs by itself at 2 p.m."
        />
        <StaffScreens />
        <Reveal className="mt-12">
          <h3 className="text-[22px] font-bold leading-tight">Try it yourself</h3>
          <p className="mb-5 mt-2 max-w-read text-[15.5px]">
            Choose courier or UPS for each receipt, then press Run. One of them can’t be read, so you can see what happens when something goes wrong.
          </p>
          <CourierButtonDemo />
        </Reveal>
      </section>

      <section id="workflow" className="page pt-20" style={{ scrollMarginTop: 68 }}>
        <SectionHead
          n="03"
          title="How the automation works"
          intro="It has three parts: send the orders, get the tracking numbers, and finish the task in the pharmacy’s order system. Press Execute to watch one order go through, or select a step to see what it does."
        />
        <Reveal>
          <WorkflowCanvas />
        </Reveal>
        <p className="mt-3 text-[13.5px] text-muted">Shortened to the 12 main steps. The order is made up.</p>
        <Reveal className="mt-12">
          <h3 className="text-[22px] font-bold leading-tight">The real workflow in n8n</h3>
          <p className="mb-5 mt-2 max-w-read text-[15.5px]">
            This is the full version, with all 47 steps. From top to bottom, the rows send orders to the courier, finish the task, save tracking numbers, and send a weekly email to a clinic. In the labels, Nimble is the pharmacy’s order system, Falcon is the courier, and Stamps is UPS.
          </p>
          {/* Phones: keep the wide canvas readable and let it scroll sideways inside its frame. */}
          <div className="overflow-x-auto rounded-2xl border border-[#34363F] bg-[#171717]">
            <ZoomImage src={realCanvas} alt={CANVAS_ALT} title="The real n8n workflow" width={1848} height={456} className="w-[1100px] p-3 lg:w-full">
              <img
                src={realCanvas}
                alt={CANVAS_ALT}
                width={1848}
                height={456}
                loading="lazy"
                decoding="async"
                className="block h-auto w-full"
              />
            </ZoomImage>
          </div>
          <p className="mt-3 text-[13.5px] text-muted">
            <span className="lg:hidden">Swipe sideways to see it all. </span>A real screenshot with no patient data. Private details are covered. Select it to open it full size.
          </p>
        </Reveal>
      </section>

      <section id="receipt" className="page pt-20" style={{ scrollMarginTop: 68 }}>
        <SectionHead
          n="04"
          title="The hardest part: reading the address"
          intro="People write addresses in different ways. Some had mistakes, and some had the suite number on the wrong line. AI could work those out, but code needs a rule for each one, so I kept testing and adding rules. In this example, “408” is an apartment number, but nothing on the receipt says so."
        />
        <Reveal>
          <ReceiptParser />
        </Reveal>
        <Reveal className="card mt-4 grid items-center gap-6 p-6 sm:p-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div>
            <h3 className="text-[20px] font-bold leading-tight">Finding the apartment number</h3>
            <p className="mt-2 text-[15px]">
              The code looks for “Apt”, “Suite” or “Unit” first. If it finds none, it checks for a number right after a word like “Drive” or “Street”.
            </p>
          </div>
          <pre className="overflow-x-auto rounded-xl bg-[#17181D] p-4 font-mono text-[12.5px] leading-relaxed text-[#E4E6ED]" tabIndex={0} role="region" aria-label="Simplified JavaScript from the address step">
            <code>{ADDRESS_RULE}</code>
          </pre>
        </Reveal>
      </section>

      <AutomationSystem n="05" />

      <section id="decisions" className="page pt-20" style={{ scrollMarginTop: 68 }}>
        <SectionHead n="06" title="Why I took the AI out" intro="AI helped me build this faster, but I didn’t want patient information going through it." />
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

        <Reveal id="decision-copies" className="card mt-4 grid scroll-mt-[136px] items-center gap-6 p-6 sm:p-8 lg:grid-cols-2">
          <div>
            <h3 className="text-[22px] font-bold leading-tight">One copy for each location</h3>
            <p className="mt-2 text-[15.5px]">
              All four locations use the same automation, but each has its own copy and its own logins. I could have combined them into one, but I didn’t want to mix the logins.
            </p>
          </div>
          <ul className="grid grid-cols-2 gap-2">
            {LOCATIONS.map((name) => (
              <li key={name} className="glass-inner flex items-center gap-3 rounded-xl border border-line bg-surface p-3.5">
                <KeyRound size={18} className="shrink-0 text-teal" aria-hidden />
                <span className="text-[14.5px] font-medium leading-tight text-ink">
                  {name}
                  <span className="block text-[13px] font-normal text-muted">Own logins</span>
                </span>
              </li>
            ))}
          </ul>
        </Reveal>

        <div id="decision-couriers" className="mt-6 grid scroll-mt-[136px] gap-4 md:grid-cols-3">
          {c.executionNotes.map((n, i) => (
            <Reveal key={n.title} delay={i * 0.06} className="border-t-2 border-teal pt-4">
              <h3 className="text-[16.5px] font-semibold">{n.title}</h3>
              <p className="mt-1.5 text-[15px]">{n.body}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  )
}
