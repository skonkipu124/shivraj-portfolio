import { Briefcase, Dumbbell, Gamepad2, GraduationCap, MapPin, Pill, ShieldCheck, Sparkles } from 'lucide-react'
import { CopyEmailButton, GitHubLink, LinkedInLink, ResumeDownload } from '../components/ContactActions'
import { SITE } from '../config'
import portrait from '../assets/shivraj-portrait.webp'
import LocationLine from '../components/LocationLine'
import Page from '../components/Page'
import { SKILLS } from '../data/profile'
import { Reveal } from '../lib/motion'
import { usePageMeta } from '../lib/usePageMeta'

const WHAT_I_DO = [
  {
    title: 'I learn how the work happens',
    body: 'Before I draw a screen, I follow the task from start to finish: who does it, who they hand it to, and what happens when something goes wrong.',
  },
  {
    title: 'I design the product',
    body: 'I turn that into flows, wireframes and finished screens, with a design system behind them and prototypes people can click through.',
  },
  {
    title: 'I bring it to life',
    body: 'I direct agentic AI workflows to build what I designed, front to back, and keep every design decision, motion and small detail in my hands.',
  },
]

const WHAT_I_BRING = [
  {
    title: 'Designs that survive the build',
    body: 'I take my designs all the way to a working product, so less gets lost between the mockup and what people use.',
  },
  {
    title: 'A head start in healthcare',
    body: 'I already work around prior authorizations, insurance claims and HIPAA, so there is less to explain on day one.',
  },
  {
    title: 'Less busywork for the team',
    body: 'I look for the copying, checking and chasing that a better flow can remove, and give people that time back.',
  },
  {
    title: 'Screens more people can use',
    body: 'I design to WCAG 2.1 AA, with clear contrast, full keyboard use and plain wording.',
  },
]

const FREE_TIME = [
  { Icon: Gamepad2, title: 'Computer games', body: 'I love playing them, and I do whenever I have some free time.' },
  { Icon: Dumbbell, title: 'The gym', body: 'This is where my mind refreshes, and I come back to work clearer.' },
  { Icon: Sparkles, title: 'New technology', body: 'I follow how it is changing the world, and try to bring it into my own daily workflows and AI agents.' },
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
  usePageMeta('About', 'Shivraj Konkipudi is a UX engineer and product designer for healthcare, with an M.Sc. in UX/UI & Interaction Design.')
  return (
    <Page>
      <div className="page grid gap-12 pb-8 pt-12 sm:pt-20 lg:grid-cols-12 lg:gap-14">
        <div className="min-w-0 lg:col-span-8">
          <Reveal>
            <p className="label">About Me</p>
            <h1 className="mt-4 text-[36px] font-bold leading-[1.08] sm:text-[48px]">
              Hi, I’m Shivraj, a UX engineer and product designer for healthcare.
            </h1>
            <LocationLine className="mt-4 text-[15px]" />
          </Reveal>
          <Reveal delay={0.06} className="mt-8 max-w-read space-y-5 text-[17px]">
            <p>
              I design how a product works and feels, then use agentic AI workflows to turn the design into something real. I
              work in healthcare, where the people using it are busy, often interrupted, and can’t afford a mistake. Right now I
              do this for a pharmacy with four locations.
            </p>
            <p>
              Ask my teammates what I’m best at and they’ll say <strong className="font-semibold text-ink">problem solving</strong>.
              I like the hardest problems most. To me that is what a designer is for: finding an answer that is simple, clean and
              good looking, so anybody can understand it and use it.
            </p>
          </Reveal>

          <section className="mt-20">
            <Reveal>
              <H2 eyebrow="How I Got Here">It started with Photoshop</H2>
            </Reveal>
            <Reveal delay={0.05} className="mt-6 max-w-read space-y-5 text-[17px]">
              <p>
                After 10th grade I got hooked on online design communities. I wanted to know how people made the things they
                posted, so I took a Photoshop course, and that was it.
              </p>
              <p>
                I went on to a bachelor’s in animation design, where I learned motion graphics and animation. Then I took a
                master’s in UX/UI and interaction design to learn how a good design becomes something people can use. I wanted
                my work to move well, look clean and hold up in real use.
              </p>
            </Reveal>
          </section>

          <section className="mt-20">
            <Reveal>
              <H2 eyebrow="What I Do">From the first question to the finished product</H2>
            </Reveal>
            <div className="mt-8 divide-y divide-line border-y border-line">
              {WHAT_I_DO.map((x, i) => (
                <Reveal key={x.title} delay={i * 0.05} className="grid gap-1.5 py-6 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-8">
                  <h3 className="text-[19px] font-semibold leading-snug">{x.title}</h3>
                  <p className="text-[16px]">{x.body}</p>
                </Reveal>
              ))}
            </div>
          </section>

          <section className="mt-20">
            <Reveal>
              <H2 eyebrow="Skills">What I’m good at</H2>
            </Reveal>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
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
                </Reveal>
              ))}
            </div>
          </section>

          <section className="mt-20">
            <Reveal>
              <H2 eyebrow="What I Bring">What your team gets</H2>
            </Reveal>
            <div className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {WHAT_I_BRING.map((x, i) => (
                <Reveal key={x.title} delay={i * 0.05}>
                  <h3 className="text-[18px] font-semibold leading-snug">{x.title}</h3>
                  <p className="mt-1.5 text-[16px]">{x.body}</p>
                </Reveal>
              ))}
            </div>
          </section>

          <section className="mt-20">
            <Reveal>
              <H2 eyebrow="Away From Work">How I spend my free time</H2>
            </Reveal>
            <div className="mt-8 grid gap-x-8 gap-y-8 sm:grid-cols-3">
              {FREE_TIME.map((x, i) => (
                <Reveal key={x.title} delay={i * 0.05}>
                  <x.Icon size={22} className="text-teal" aria-hidden />
                  <h3 className="mt-3 text-[18px] font-semibold leading-snug">{x.title}</h3>
                  <p className="mt-1.5 text-[16px]">{x.body}</p>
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
