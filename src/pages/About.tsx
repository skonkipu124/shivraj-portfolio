import { Briefcase, GraduationCap, MapPin, Pill, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CopyEmailButton, GitHubLink, LinkedInLink, ResumeDownload } from '../components/ContactActions'
import { SITE } from '../config'
import portrait from '../assets/shivraj-portrait.webp'
import LocationLine from '../components/LocationLine'
import MotionShowcase from '../components/MotionShowcase'
import Page from '../components/Page'
import { CASES } from '../data/cases'
import { EXPERIENCE, STACK } from '../data/profile'
import { Reveal } from '../lib/motion'
import { usePageMeta } from '../lib/usePageMeta'

const PILLARS = [
  {
    n: '01',
    title: 'Workflow Before Wireframes',
    body: 'Map edge cases, compliance checks, and human handoffs first so the UI reflects real clinical mental models rather than idealized happy paths.',
  },
  {
    n: '02',
    title: 'Progressive Disclosure Under Pressure',
    body: 'Healthcare users scan; they don’t read essays. Build visual hierarchies that surface critical alerts upfront while keeping secondary details one click away.',
  },
  {
    n: '03',
    title: 'Design-to-Code Execution',
    body: 'Validate interactions directly in React, TypeScript, Tailwind CSS, and Framer, and wire real backend automation logic using n8n and APIs.',
  },
]

const META = [
  { Icon: Briefcase, k: 'Role Focus', v: 'Healthcare Product Engineer · UX/UI Designer' },
  { Icon: GraduationCap, k: 'Education', v: 'M.Sc. UX/UI & Interaction Design — Touro University (2024)' },
  { Icon: Pill, k: 'Domain Fluency', v: 'Certified Pharmacy Technician (Clinical & Payer Workflow Knowledge)' },
  {
    Icon: ShieldCheck,
    k: 'Work Authorization',
    v: 'Authorized to work in the U.S.',
    sub: 'F-1 STEM OPT · E-Verify Employer Eligible · Form I-983 Ready',
  },
  { Icon: MapPin, k: 'Location', v: SITE.location, sub: SITE.workPreference },
]

function H2({ eyebrow, children }: { eyebrow: string; children: string }) {
  return (
    <>
      <p className="label text-teal">{eyebrow}</p>
      <h2 className="mt-2 text-[26px] font-bold leading-tight sm:text-[30px]">{children}</h2>
    </>
  )
}

export default function About() {
  usePageMeta('About', 'Shivraj Konkipudi designs and builds healthcare software, with an M.Sc. in UX/UI & Interaction Design and a Pharmacy Technician certification.')
  return (
    <Page>
      <div className="page grid gap-12 pb-8 pt-12 sm:pt-20 lg:grid-cols-12 lg:gap-14">
        <div className="min-w-0 lg:col-span-8">
          <Reveal>
            <p className="label">About Me</p>
            <h1 className="mt-4 text-[36px] font-bold leading-[1.08] sm:text-[48px]">
              Bridging the gap between the pharmacy counter and the codebase.
            </h1>
            <LocationLine className="mt-4 text-[15px]" />
          </Reveal>
          <Reveal delay={0.06} className="mt-8 max-w-read space-y-5 text-[17px]">
            <p>
              Most healthcare software fails because the people designing it have never stood behind a pharmacy counter during
              a rush—managing blocked prior authorizations, missing prescriber faxes, and impatient patients across four
              disconnected screens.
            </p>
            <p>
              I bring both sides of the equation. Alongside my <strong className="font-semibold text-ink">M.Sc. in UX/UI &amp; Interaction Design</strong>{' '}
              from Touro University, I hold a <strong className="font-semibold text-ink">Pharmacy Technician certification</strong> and build
              production web interfaces and workflow tools at <strong className="font-semibold text-ink">Ultra Care Pharmacy (Riddhi Rx)</strong>. That
              firsthand clinical domain fluency allows me to map complex insurance adjudication, prior authorization, and HIPAA
              compliance requirements directly into intuitive web interfaces—without guesswork.
            </p>
          </Reveal>

          <section className="mt-20">
            <Reveal>
              <H2 eyebrow="How I Build">Three engineering &amp; UX pillars</H2>
            </Reveal>
            <div className="mt-8 divide-y divide-line border-y border-line">
              {PILLARS.map((p, i) => (
                <Reveal key={p.n} delay={i * 0.05} className="grid gap-2 py-6 sm:grid-cols-[88px_1fr]">
                  <span className="font-mono text-[13px] font-semibold text-teal">{p.n} /</span>
                  <div>
                    <h3 className="text-[19px] font-semibold">{p.title}</h3>
                    <p className="mt-1.5 max-w-read text-[16px]">{p.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </section>

          <section className="mt-20">
            <Reveal>
              <MotionShowcase />
            </Reveal>
          </section>

          <section className="mt-20">
            <Reveal>
              <H2 eyebrow="Experience">Timeline</H2>
            </Reveal>
            <div role="list" className="mt-8 border-t border-line">
              {EXPERIENCE.map((x, i) => (
                <Reveal key={x.role} delay={i * 0.04}>
                  <div role="listitem" className="grid gap-1 border-b border-line py-5 sm:grid-cols-[1fr_auto] sm:gap-6">
                    <div>
                      <p className="font-display text-[17px] font-semibold tracking-tightest text-ink">{x.role}</p>
                      <p className="text-[15px] text-body">{x.org}</p>
                    </div>
                    <p className="whitespace-nowrap font-mono text-[12.5px] font-medium uppercase tracking-label text-muted sm:pt-1">{x.dates}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </section>

          <section className="mt-20">
            <Reveal>
              <H2 eyebrow="Core Stack">Tools I design and build with</H2>
            </Reveal>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {STACK.map((s, i) => (
                <Reveal key={s.title} delay={i * 0.05} className="card flex flex-col p-5">
                  <h3 className="text-[16px] font-semibold">{s.title}</h3>
                  <ul className="mt-3 space-y-1.5">
                    {s.items.map((it) => (
                      <li key={it} className="text-[14.5px] text-body">
                        {it}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-5">
                    <p className="border-t border-line pt-3 text-[13px] text-muted">See it in</p>
                    {s.seenIn.map((slug) => (
                      <Link key={slug} to={`/work/${slug}`} className="flex min-h-[44px] items-center text-[14.5px] font-semibold leading-snug text-teal underline-offset-4 hover:underline sm:min-h-[36px]">
                        {CASES[slug].title}
                      </Link>
                    ))}
                  </div>
                </Reveal>
              ))}
            </div>
          </section>
        </div>

        <aside className="lg:col-span-4">
          <Reveal delay={0.1} className="card p-6 [@media(min-width:1024px)_and_(min-height:820px)]:sticky [@media(min-width:1024px)_and_(min-height:820px)]:top-[92px]">
            <div className="flex items-center gap-4">
              <img
                src={portrait}
                alt="Shivraj Konkipudi"
                width={640}
                height={640}
                decoding="async"
                className="h-16 w-16 shrink-0 rounded-full object-cover"
              />
              <p className="font-display text-[19px] font-bold leading-tight tracking-tightest text-ink">Shivraj Konkipudi</p>
            </div>
            {/* Actions come first so they are on screen without scrolling past the details. */}
            <div className="mt-5 grid grid-cols-2 gap-2 [&>*]:w-full [&>*]:!px-3 [&>span>button]:w-full [&>span>button]:whitespace-nowrap [&>span>button]:!px-2 [&>span]:!px-0">
              <CopyEmailButton variant="solid" label="Copy Email" />
              <LinkedInLink className="btn-secondary" />
              <GitHubLink className="btn-secondary" />
              <ResumeDownload className="btn-secondary" label="Resume" />
            </div>
            <div className="my-5 h-px bg-line" aria-hidden />
            <p className="label">At a glance</p>
            <dl className="mt-4 space-y-4">
              {META.map((m) => (
                <div key={m.k} className="relative pl-[30px]">
                  <dt className="label">
                    <m.Icon size={18} className="absolute left-0 top-0.5 text-teal" aria-hidden />
                    {m.k}
                  </dt>
                  <dd className="mt-0.5 text-[14.5px] font-medium leading-snug text-ink">{m.v}</dd>
                  {m.sub && <dd className="mt-1 font-mono text-[12px] leading-relaxed text-muted">{m.sub}</dd>}
                </div>
              ))}
            </dl>
          </Reveal>
        </aside>
      </div>
    </Page>
  )
}
