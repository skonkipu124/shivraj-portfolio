import { Briefcase, Cpu, Dumbbell, Gamepad2, GraduationCap, MapPin, MoonStar, Pill, ShieldCheck, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { ContactRow } from '../components/ContactActions'
import { SITE } from '../config'
import portrait from '../assets/shivraj-portrait.webp'
import LocationLine from '../components/LocationLine'
import Page from '../components/Page'
import { SKILLS } from '../data/profile'
import { Reveal } from '../lib/motion'
import { usePageMeta } from '../lib/usePageMeta'

/** The five-second version: three cards right under the intro. */
const QUICK: { value: ReactNode; body: string }[] = [
  { value: '4 pharmacy locations', body: 'Designing around live prior auths, claims, audits, and deliveries.' },
  {
    value: (
      <>
        <span className="whitespace-nowrap">60–90 min</span>{' '}
        <span className="whitespace-nowrap">
          <span aria-hidden>→</span>
          <span className="sr-only">down to</span> ~12 min
        </span>
      </>
    ),
    body: 'Automated a daily 60-delivery receipt batch into ~7 minutes of hands-on work (save PDFs, run the flow, click print).',
  },
  {
    value: 'AMD\u00a0/ Deloitte\u00a0/ NYBPC',
    body: 'Before this. Graphics and motion QA at AMD, enterprise tools at Deloitte, an M.S. in UX/UI at Touro, and a New York Business Plan Competition finalist app (CommuniCare).',
  },
]

const HOW_I_WORK = [
  {
    title: 'Watch the real job first',
    body: 'Before I open Figma, I trace who starts the task, what gets copied between tabs, and what breaks when the phone rings.',
  },
  {
    title: 'Design clean and accessible',
    body: 'Flows, wireframes, design systems, and clickable prototypes built to WCAG 2.1 AA. Clear contrast, full keyboard use, plain words. My animation background helps here too: motion shows people what changed without making them read.',
  },
  {
    title: 'Ship working builds, not dead mockups',
    body: 'I run AI-assisted workflows and n8n automations to turn my designs into real React and TypeScript builds, while keeping every layout choice, state, edge case, and usability call in my own hands.',
  },
]

const WHAT_YOU_GET = [
  { title: 'Less ramp-up on day one', body: 'I already know how pharmacy queues, prior auths, and HIPAA actually play out.' },
  { title: 'Less busywork for staff', body: 'I go after the copying, checking, and chasing a better flow can kill.' },
  { title: 'Ideas tested as real software', body: 'Working prototypes catch the awkward states a static Figma frame hides.' },
  { title: 'Accessible from the start', body: 'High contrast, keyboard navigation, and wording anyone can scan fast.' },
]

const OUTSIDE_WORK = [
  { Icon: Dumbbell, title: 'The gym', body: '4 to 5 days a week. Best way to reset my head.' },
  { Icon: Cpu, title: 'Building weird side projects', body: '3D printing prototypes, ESP32 boards, LEDs, and interactive visuals.' },
  { Icon: MoonStar, title: 'Being outdoors after dark', body: 'Scenic drives, hiking, camping, and stargazing.' },
  { Icon: Gamepad2, title: 'Games, anime, and writing', body: 'FIFA, keeping up with One Piece, and writing poetry in English and Telugu.' },
]

/** The panel's rows. Each `sub` item stays whole when the line wraps. */
const META: { Icon: LucideIcon; k: string; v: string; sub?: string[] }[] = [
  { Icon: Briefcase, k: 'Role Focus', v: 'Product Designer, UX\u00a0Engineer, or\u00a0UX/UI\u00a0Designer' },
  { Icon: GraduationCap, k: 'Education', v: 'M.S. UX/UI & Interaction Design', sub: ['Touro University', '2024'] },
  { Icon: Pill, k: 'Domain Fluency', v: 'Clinical, pharmacy and insurance workflows' },
  {
    Icon: ShieldCheck,
    k: 'Work Authorization',
    v: 'Authorized to work in the U.S.',
    sub: ['F-1 STEM OPT', 'Form I-983 Ready', 'E-Verify Employer Eligible'],
  },
  { Icon: MapPin, k: 'Location', v: SITE.location, sub: SITE.workPreference ? [SITE.workPreference] : undefined },
]

function H2({ children }: { children: string }) {
  return <h2 className="text-[26px] font-bold leading-tight sm:text-[30px]">{children}</h2>
}

export default function About() {
  usePageMeta('About', 'Shivraj Konkipudi is a product designer and UX engineer focused on healthcare. Designs healthcare software and builds working versions of it.')
  return (
    <Page>
      <div className="page grid gap-12 pb-8 pt-10 sm:pt-12 lg:grid-cols-12 lg:gap-14">
        <div className="min-w-0 lg:col-span-8">
          {/* On phones the cards come before the paragraphs, so the numbers are on the first screen. */}
          <div className="flex flex-col">
            <Reveal>
              <h1 className="text-[36px] font-bold leading-[1.08] sm:text-[48px]">Hi, I’m Shivraj.</h1>
              <p className="mt-2 font-display text-[19px] font-semibold leading-snug tracking-tightest text-ink sm:text-[22px]">
                Product Designer &amp; UX Engineer focused on healthcare.
              </p>
              <LocationLine className="mt-2 text-[15px]" />
            </Reveal>
            <Reveal delay={0.06} className="order-last mt-7 space-y-3.5 text-[16px] sm:order-none sm:mt-5">
              <p>
                I design healthcare software and build working versions of it. Right now I do that for a four-location pharmacy
                group, where the people using the screen are mid-call, getting interrupted, and can’t afford a mistake. I’m not
                guessing how a pharmacy works. I watch it happen every day.
              </p>
              <p>
                Mostly, I like finding the messy part everyone just puts up with, cutting the extra clicks, and making it simple
                enough that anyone can use it on a rough shift.
              </p>
            </Reveal>
            <Reveal delay={0.1} className="mt-6">
              <h2 className="label">The quick version</h2>
              <ul className="mt-2.5 grid gap-2.5 sm:grid-cols-3 sm:gap-3">
                {QUICK.map((q) => (
                  <li key={q.body} className="card p-4">
                    <p className="font-display text-[19px] font-bold leading-tight tracking-tightest text-teal sm:text-[16.5px] min-[1700px]:text-[19px]">{q.value}</p>
                    <p className="mt-1.5 text-[13.5px] leading-snug">{q.body}</p>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <section className="mt-20">
            <Reveal>
              <H2>How I got here</H2>
            </Reveal>
            <Reveal delay={0.05} className="mt-6 max-w-read space-y-5 text-[17px]">
              <p>
                It started after 10th grade. I kept hanging out on online design forums wondering how people made the stuff they
                posted, took a Photoshop course, and never stopped.
              </p>
              <p>
                I studied animation design for my bachelor’s because I wanted to understand how things move. From there I tested
                graphics QA at AMD, designed internal HR tools at Deloitte, and moved to New York for a master’s in UX/UI and
                interaction design. In grad school I built accessible web systems and co-designed CommuniCare, a personal safety
                app that made the NYBPC finals.
              </p>
              <p>
                Then I got into pharmacy operations, and I realized this is the problem space I want to stay in. Healthcare
                software isn’t about making pretty dashboards. It’s about helping a busy person get the right med out the door
                without missing a step.
              </p>
            </Reveal>
          </section>

          <section className="mt-20">
            <Reveal>
              <H2>How I work</H2>
            </Reveal>
            <div className="mt-8 divide-y divide-line border-y border-line">
              {HOW_I_WORK.map((x, i) => (
                <Reveal key={x.title} delay={i * 0.05} className="grid gap-1.5 py-6 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-8">
                  <h3 className="text-[19px] font-semibold leading-snug">{x.title}</h3>
                  <p className="text-[16px]">{x.body}</p>
                </Reveal>
              ))}
            </div>
          </section>

          <section className="mt-20">
            <Reveal>
              <H2>Tools &amp; domains</H2>
            </Reveal>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {SKILLS.map((s, i) => (
                <Reveal key={s.title} delay={i * 0.05} className="card p-5">
                  <h3 className="text-[16px] font-semibold">{s.title}</h3>
                  <ul className="mt-3 space-y-1.5">
                    {s.items.map((it) => (
                      <li key={it} className="text-[14.5px] text-body">
                        {it}
                      </li>
                    ))}
                  </ul>
                  {s.note && <p className="mt-3 border-t border-line pt-3 text-[14px] leading-snug text-muted">{s.note}</p>}
                </Reveal>
              ))}
            </div>
          </section>

          <section className="mt-20">
            <Reveal>
              <H2>What your team gets</H2>
            </Reveal>
            <div className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {WHAT_YOU_GET.map((x, i) => (
                <Reveal key={x.title} delay={i * 0.05}>
                  <h3 className="text-[18px] font-semibold leading-snug">{x.title}</h3>
                  <p className="mt-1.5 text-[16px]">{x.body}</p>
                </Reveal>
              ))}
            </div>
          </section>

          <section className="mt-20">
            <Reveal>
              <H2>Outside of work</H2>
            </Reveal>
            <div className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {OUTSIDE_WORK.map((x, i) => (
                <Reveal key={x.title} delay={i * 0.05}>
                  <x.Icon size={22} className="text-teal" aria-hidden />
                  <h3 className="mt-3 text-[18px] font-semibold leading-snug">{x.title}</h3>
                  <p className="mt-1.5 text-[16px]">{x.body}</p>
                </Reveal>
              ))}
            </div>
          </section>

          <section className="mt-20">
            <Reveal>
              <H2>Let’s talk</H2>
              <p className="mt-6 max-w-read text-[17px]">
                I’m looking for Product Designer, UX/UI Designer, or UX Engineer roles in healthcare. Remote, hybrid around D.C.
                and Maryland, or open to relocating for the right team.
              </p>
            </Reveal>
          </section>
        </div>

        <aside className="about-aside lg:col-span-4">
          <div className="about-float">
            <Reveal delay={0.1} className="about-panel card">
              <div className="about-id flex flex-col items-center border-b border-line text-center">
                <p className="label">At a glance</p>
                <img
                  src={portrait}
                  alt=""
                  width={640}
                  height={640}
                  decoding="async"
                  className="about-photo shrink-0 rounded-full object-cover"
                />
                <p className="about-name font-display font-bold leading-tight tracking-tightest text-ink">Shivraj Konkipudi</p>
                <ContactRow className="about-links justify-center" />
              </div>
              <dl className="about-facts">
                {META.map((m) => (
                  <div key={m.k} data-fact={m.k} className="relative pl-[30px]">
                    <dt className="text-[12.5px] leading-snug text-muted">
                      <m.Icon size={18} className="absolute left-0 top-[3px] text-teal" aria-hidden />
                      {m.k}
                    </dt>
                    <dd className="mt-0.5 text-[14.5px] font-semibold leading-snug text-ink [text-wrap:pretty]">{m.v}</dd>
                    {m.sub && (
                      <dd className="mt-0.5 text-[13px] leading-snug text-muted">
                        {m.sub.map((x, i) => (
                          <span key={x}>
                            {i > 0 && ' '}
                            <span className="inline-block">
                              {x}
                              {i < m.sub!.length - 1 && ' ·'}
                            </span>
                          </span>
                        ))}
                      </dd>
                    )}
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </aside>
      </div>
    </Page>
  )
}
