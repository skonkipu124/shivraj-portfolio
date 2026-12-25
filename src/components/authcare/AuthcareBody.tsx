import { ArrowRight, ArrowUpRight, Eye, FileText, Files, Lightbulb, ListChecks, PenLine, UserRound } from 'lucide-react'
import cropDenied from '../../assets/authcare/crop-denied.webp'
import cropLevels from '../../assets/authcare/crop-levels.webp'
import { AUTHCARE_DEMO, SHOT, STAGES, WALKTHROUGH, WORDING } from '../../data/authcare'
import type { CaseStudy } from '../../data/cases'
import { Reveal } from '../../lib/motion'
import { BeforeAfter, SectionHead } from '../case/CaseParts'
import CompareSlider from './CompareSlider'
import EvidenceCheck from './EvidenceCheck'
import Evolution from './Evolution'
import Ideation from './Ideation'
import LiveDemo from './LiveDemo'
import Wireframes from './Wireframes'

export const AUTHCARE_SECTIONS = [
  { id: 'problem', n: '01', label: 'Problem' },
  { id: 'approach', n: '02', label: 'Approach' },
  { id: 'ideation', n: '03', label: 'Ideation' },
  { id: 'iteration', n: '04', label: 'Iteration' },
  { id: 'app', n: '05', label: 'Final App' },
  { id: 'decisions', n: '06', label: 'Decisions' },
  { id: 'rules', n: '07', label: 'Rules' },
  { id: 'impact', n: '08', label: 'Outcomes' },
]

const AMA_SURVEY = 'https://www.ama-assn.org/press-center/ama-press-releases/ama-survey-prior-authorization-reform-pledge-falls-short-physicians'
const BURDEN = [
  { value: '40', label: 'prior authorizations a week for the average physician' },
  { value: '13 hours', label: 'of physician and staff time a week spent on them' },
  { value: '95%', label: 'of physicians say it delays access to necessary care' },
]

const PROBLEM_ICON = { 'Cognitive Load': UserRound, 'System Fragmentation': Files, 'Compliance / Error Risk': FileText }

const FINAL = STAGES[STAGES.length - 1]

const RULES = [
  'AuthCare never makes a clinical decision and never signs for a provider.',
  'A request can’t be submitted until every criterion is met.',
  'The provider is asked only after the paperwork is complete.',
  'If a signed request loses its proof, it needs a new signature.',
  'Every change is added to a log that can’t be edited.',
]

const USERS = [
  {
    role: 'Prior authorization specialist',
    tag: 'Main user',
    job: 'Gathers proof, submits requests, answers insurers and appeals denials, for many patients at once.',
    needs: ['Which patient to help first', 'What each request is still missing', 'Where the proof came from'],
  },
  {
    role: 'Ordering provider',
    tag: 'Second user',
    job: 'Reviews the evidence and signs for the clinical reason, in between seeing patients.',
    needs: ['One finished request, not a string of questions', 'The evidence on the same page', 'A way to send it back'],
  },
]

const JOBS = [
  { name: 'Cook County Health', href: 'https://cookcountyhealth.org/wp-content/uploads/9983-PriorAuthorizationSpecialist-Finance-RevenueCycle-1.12.2024-public.pdf' },
  { name: 'UW Health', href: 'https://www.uwhealth.org/files-directory/position-descriptions/billing-insurance-medical.coding/clinical.authorization.spec.440033.pdf' },
]
const CMS_DEADLINES = 'https://www.cms.gov/medicare/appeals-grievances/prescription-drug/coverage-determinations'

const PROCESS = [
  { Icon: PenLine, title: 'Brief', body: 'I set the goal, the users and the things the app must never do.' },
  { Icon: Lightbulb, title: 'Explore', body: 'I compared ideas as working screens, so I could click through each one.' },
  { Icon: Eye, title: 'Review', body: 'I went through every version and decided what to keep, change or drop.' },
  { Icon: ListChecks, title: 'Test', body: '56 unit tests and 51 browser tests check the rules and main paths.' },
]

function SubHead({ title, intro }: { title: string; intro?: string }) {
  return (
    <Reveal className="mb-5 max-w-[720px]">
      <h3 className="text-[22px] font-bold leading-tight sm:text-[24px]">{title}</h3>
      {intro && <p className="mt-2 text-[15.5px]">{intro}</p>}
    </Reveal>
  )
}

/** AuthCare: problem, users and process, explored directions, iterations, the final flow, then the decisions and safeguards behind it. */
export default function AuthcareBody({ c }: { c: CaseStudy }) {
  return (
    <>
      <div className="page pt-10">
        <Reveal>
          <a href={AUTHCARE_DEMO} target="_blank" rel="noreferrer" className="group block overflow-hidden rounded-2xl border border-line transition-colors hover:border-teal" aria-label="Open the AuthCare live demo">
            <img src={FINAL.image} alt={FINAL.alt} {...SHOT} decoding="async" className="block h-auto w-full" />
          </a>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[14px] text-muted">The final app, opening on who needs help first.</p>
            <a href={AUTHCARE_DEMO} target="_blank" rel="noreferrer" className="btn-primary">
              Open the live demo <ArrowUpRight size={16} aria-hidden />
            </a>
          </div>
        </Reveal>
      </div>

      <section id="problem" className="page pt-20" style={{ scrollMarginTop: 130 }}>
        <SectionHead
          n="01"
          title="One missing page can hold up a treatment"
          intro="Before an insurer pays for some drugs, scans and surgeries, it has to approve them. That’s prior authorization. The hospital has to prove the patient meets each of the insurer’s rules, and the proof is spread across faxes, the chart and refill records."
        />
        <Reveal className="card overflow-hidden">
          <dl className="grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {BURDEN.map((b) => (
              <div key={b.value} className="flex flex-col-reverse justify-end p-5 sm:p-6">
                <dt className="mt-1 text-[15px]">{b.label}</dt>
                <dd className="font-display text-[32px] font-bold leading-tight tracking-tightest text-ink">{b.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
        <p className="mt-3 text-[13.5px] text-muted">
          Source:{' '}
          <a href={AMA_SURVEY} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">
            American Medical Association survey of 1,000 physicians, 2025
          </a>
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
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
          <BeforeAfter c={c} labels={['Without AuthCare', 'With AuthCare']} notes={['Five steps, each easy to lose track of', 'The same five steps in one place']} />
        </Reveal>
      </section>

      <section id="approach" className="page pt-20" style={{ scrollMarginTop: 130 }}>
        <SectionHead
          n="02"
          title="Two people, one request"
          intro="The first brief was for pharmacy and clinic staff in general. I narrowed it to the people a request really passes between in a hospital."
        />
        <div className="grid gap-4 md:grid-cols-2">
          {USERS.map((u, i) => (
            <Reveal key={u.role} delay={i * 0.06} className="card p-6 sm:p-8">
              <p className="label text-teal">{u.tag}</p>
              <h3 className="mt-1.5 text-[20px] font-bold leading-tight">{u.role}</h3>
              <p className="mt-2 text-[15.5px]">{u.job}</p>
              <p className="mt-5 text-[14px] font-semibold text-ink">Needs to see</p>
              <ul className="mt-2 space-y-2">
                {u.needs.map((n) => (
                  <li key={n} className="flex gap-3 text-[15.5px] text-ink">
                    <span className="mt-[10px] h-1.5 w-1.5 shrink-0 rounded-full bg-teal" aria-hidden />
                    {n}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
        <p className="mt-4 max-w-read text-[14px] text-muted">
          Based on desk research: job descriptions from{' '}
          {JOBS.map((j, i) => (
            <span key={j.name}>
              {i > 0 && ' and '}
              <a href={j.href} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">
                {j.name}
              </a>
            </span>
          ))}
          , and{' '}
          <a href={CMS_DEADLINES} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">
            Medicare’s decision deadlines
          </a>
          . Interviews with specialists come next.
        </p>
        <Reveal className="card mt-8 p-6 sm:p-8">
          <p className="label">The design question</p>
          <p className="mt-2 max-w-[34ch] font-display text-[22px] font-bold leading-snug tracking-tight text-ink sm:text-[26px]">
            How might we show the one thing each request is missing, so nobody has to go looking for it?
          </p>
        </Reveal>
        <div className="mt-14">
          <SubHead
            title="A human-in-the-loop process"
            intro="I built AuthCare with an agentic AI workflow. Agents wrote the code and drafted the text for each version, and every design decision came back to me."
          />
          <ol className="grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS.map((b, i) => (
              <li key={b.title}>
                <Reveal delay={i * 0.06} className="border-t-2 border-teal pt-4">
                  <b.Icon size={22} className="text-teal" aria-hidden />
                  <h4 className="mt-2.5 text-[17px] font-semibold">
                    {i + 1}. {b.title}
                  </h4>
                  <p className="mt-1.5 text-[15px]">{b.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="ideation" className="page pt-20" style={{ scrollMarginTop: 130 }}>
        <SectionHead
          n="03"
          title="Working out the shape"
          intro="First, the screens the product brief called for. Then the directions I compared, including the ones I turned down."
        />
        <SubHead title="Low-fidelity wireframes" intro="Based on the original product requirements, with color and detail left out to focus on what goes where." />
        <Wireframes />
        <div className="mt-20">
          <SubHead title="Three questions, eleven options" intro="Each picture is a real screen from the app as I tried it that way." />
          <div className="mt-10">
            <Ideation />
          </div>
        </div>
      </section>

      <section id="iteration" className="page pt-20" style={{ scrollMarginTop: 130 }}>
        <SectionHead
          n="04"
          title="From everything at once to what’s next"
          intro="The first build showed all it knew. The final one opens on who needs you first."
        />
        <Reveal>
          <CompareSlider />
        </Reveal>
        <div className="mt-14">
          <SubHead title="How it got there" intro="Pick a version to see what I tried and what it taught me." />
          <Reveal>
            <Evolution />
          </Reveal>
        </div>
      </section>

      <section id="app" className="page pt-20" style={{ scrollMarginTop: 130 }}>
        <SectionHead
          n="05"
          title="Follow one request"
          intro="Maya Alvarez, a sample patient with type 2 diabetes, is prescribed Mounjaro. Her insurer wants four things first, and one of them is out of date."
        />
        <ol className="grid gap-x-5 gap-y-10 md:grid-cols-2">
          {WALKTHROUGH.map((s, i) => (
            <li key={s.title}>
              <Reveal delay={(i % 2) * 0.06}>
                <a href={s.image} target="_blank" rel="noreferrer" aria-label={`Open full size: ${s.title}`} className="block overflow-hidden rounded-2xl border border-line transition-colors hover:border-teal">
                  <picture>
                    <source media="(max-width: 639px)" srcSet={s.phone.src} width={s.phone.width} height={s.phone.height} />
                    <img src={s.image} alt={s.alt} {...SHOT} loading="lazy" decoding="async" className="block h-auto w-full" />
                  </picture>
                </a>
                <h3 className="mt-3 text-[17px] font-semibold">
                  {i + 1}. {s.title}
                </h3>
                <p className="mt-0.5 text-[15px]">{s.body}</p>
              </Reveal>
            </li>
          ))}
        </ol>
        <div className="mt-14">
          <SubHead title="Try it yourself" intro="Sign in with the details already filled in, then choose Open Maya. A guide at the top leads you through eight steps. Nothing you do is sent anywhere." />
          <Reveal>
            <LiveDemo />
          </Reveal>
        </div>
      </section>

      <section id="decisions" className="page pt-20" style={{ scrollMarginTop: 130 }}>
        <SectionHead n="06" title="Three decisions that shaped it" />
        <Reveal className="card p-5 sm:p-8">
          <h3 className="text-[22px] font-bold leading-tight">I simplified the words, then changed them back</h3>
          <p className="mt-2 max-w-read text-[15.5px]">
            I first swapped the jargon for everyday words. But the people using this read medical records all day, and “what the insurer needs” is vaguer to them than “payer criteria”. I went back to the terms they already use and cut only the ones that were just noise.
          </p>
          <div className="mt-6">
            <table className="w-full table-fixed text-left text-[13.5px] leading-snug sm:text-[15px]">
              <caption className="sr-only">The same labels in three versions of the app</caption>
              <thead>
                <tr className="border-b border-line-strong text-[13px] text-muted sm:text-[14px]">
                  <th scope="col" className="py-2.5 pr-3 font-medium">First build</th>
                  <th scope="col" className="py-2.5 pr-3 font-medium">Everyday words</th>
                  <th scope="col" className="py-2.5 font-medium text-teal">Final app</th>
                </tr>
              </thead>
              <tbody>
                {WORDING.map((w) => (
                  <tr key={w.first} className="border-b border-line last:border-0">
                    <td className="py-3 pr-3">{w.first}</td>
                    <td className="py-3 pr-3">{w.plain}</td>
                    <td className="py-3 font-semibold text-ink">{w.final}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>

        <Reveal className="card mt-4 grid items-center overflow-hidden lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="p-5 sm:p-8">
            <h3 className="text-[22px] font-bold leading-tight">Color says how urgent, words say why</h3>
            <p className="mt-2 text-[15.5px]">
              Each level of work has one color on every screen, and the words beside it always say the same thing. Someone who can’t tell red from green loses nothing.
            </p>
            <p className="mt-3 text-[15.5px]">Red means one thing in the list: an insurer is waiting for an answer today.</p>
          </div>
          <img
            src={cropLevels}
            alt="The patient list. Each row has a color bar, a status in words such as Information requested, and the next step."
            width={1480}
            height={652}
            loading="lazy"
            decoding="async"
            className="block h-auto w-full border-t border-line lg:border-l lg:border-t-0"
          />
        </Reveal>

        <Reveal className="card mt-4 grid items-center overflow-hidden lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="p-5 sm:p-8">
            <h3 className="text-[22px] font-bold leading-tight">A denial is the start of the next task</h3>
            <p className="mt-2 max-w-read text-[15.5px]">
              Earlier versions showed “Denied” while all four criteria still looked met, so there was nothing to act on. Now the denial takes that check mark away and names the criterion, the insurer’s reason and the last day to appeal.
            </p>
            <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[15.5px] font-medium text-ink">
              4 of 4 met <ArrowRight size={16} className="text-teal" aria-label="becomes" /> 3 of 4 accepted
            </p>
          </div>
          <div className="flex justify-center border-t border-line bg-[#E3F1EC] lg:border-l lg:border-t-0">
            <img
              src={cropDenied}
              alt="The Prior authorization panel after a denial. Step therapy: metformin is marked Not accepted, with the insurer’s reason."
              width={552}
              height={890}
              loading="lazy"
              decoding="async"
              className="block h-auto w-full max-w-[400px]"
            />
          </div>
        </Reveal>
      </section>

      <section id="rules" className="page pt-20" style={{ scrollMarginTop: 130 }}>
        <SectionHead
          n="07"
          title="What the app refuses to do"
          intro="A wrong attachment can cost a patient weeks, so the app checks each one. This runs the same checks AuthCare uses on Maya’s faxed lab. Change the fax to see what gets through."
        />
        <Reveal>
          <EvidenceCheck />
        </Reveal>
        <Reveal className="card mt-4 p-5 sm:p-8">
          <h3 className="text-[20px] font-bold leading-tight">Rules that hold everywhere</h3>
          <ul className="mt-4 grid gap-x-8 gap-y-3 md:grid-cols-2">
            {RULES.map((r) => (
              <li key={r} className="flex gap-3 text-[15.5px] text-ink">
                <span className="mt-[10px] h-1.5 w-1.5 shrink-0 rounded-full bg-teal" aria-hidden />
                {r}
              </li>
            ))}
          </ul>
        </Reveal>
      </section>
    </>
  )
}
