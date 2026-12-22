import { ArrowRight, ArrowUpRight, Brain, PenTool, Layers, ShieldAlert, ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import Page from '../components/Page'
import ProofStrip from '../components/ProofStrip'
import AuthcareSandbox from '../components/sandboxes/AuthcareSandbox'
import FigmaPrototype from '../components/sandboxes/FigmaPrototype'
import EnlightenBody, { ENLIGHTEN_SECTIONS } from '../components/enlighten/EnlightenBody'
import AutomationBody, { AUTOMATION_SECTIONS } from '../components/automation/AutomationBody'
import { CASES, type CaseStudy, type Slug } from '../data/cases'
import { CASE_MEDIA, CASE_PROCESS } from '../data/media'
import enPoster from '../assets/enlighten-me/01-homepage.webp'
import { Reveal } from '../lib/motion'
import { BeforeAfter, SectionHead, SubNav, Surface } from '../components/case/CaseParts'

const SECTIONS = [
  { id: 'problem', n: '01', label: 'Problem' },
  { id: 'architecture', n: '02', label: 'Workflow Architecture' },
  { id: 'executions', n: '03', label: 'Interactive Executions' },
  { id: 'impact', n: '04', label: 'Impact & Takeaways' },
]

/** Case studies with their own page body don't need an entry here. */
const SANDBOX: Partial<Record<Slug, (c: CaseStudy) => ReactNode>> = {
  authcare: () => <AuthcareSandbox />,
  'enlighten-me': (c) => <FigmaPrototype url={c.prototypeUrl!} title={c.title} poster={enPoster} />,
}

const PROBLEM_ICON = { 'Cognitive Load': Brain, 'System Fragmentation': Layers, 'Compliance / Error Risk': ShieldAlert }

const IS_PREVIEW = import.meta.env.MODE === 'preview'

/** Original design artifacts: Figma prototype (embedded on the live site) plus any screens or motion clips. */
function DesignArtifacts({ c }: { c: CaseStudy }) {
  const media = CASE_MEDIA[c.slug] ?? []
  const proto = c.slug !== 'enlighten-me' ? c.prototypeUrl : undefined
  const process = CASE_PROCESS[c.slug] ?? []
  if (!proto && media.length === 0 && process.length === 0) return null
  return (
    <div className="mt-10 space-y-4">
      {process.length > 0 && (
        <div className="pb-6">
          <Reveal className="mb-5 max-w-[720px]">
            <h3 className="text-[22px] font-bold leading-tight sm:text-[24px]">How the design evolved</h3>
            <p className="mt-2 text-[15.5px]">From the first mood board to the final style, including the version I changed after testing.</p>
          </Reveal>
          <div role="list" className="space-y-4">
            {process.map((p, i) => (
              <Reveal key={p.title} role="listitem" className="card grid overflow-hidden md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                <div className="flex flex-col justify-center gap-2 p-5 sm:p-6">
                  <p className="font-mono text-[11px] uppercase tracking-label text-teal">Step {i + 1}</p>
                  <h4 className="text-[18px] font-semibold text-ink">{p.title}</h4>
                  <p className="text-[15px]">{p.body}</p>
                </div>
                <div className="glass-deep flex items-center justify-center border-t border-line bg-subtle p-4 md:border-l md:border-t-0">
                  <img
                    src={p.image}
                    alt={p.alt}
                    loading="lazy"
                    className={`w-full rounded-lg object-contain ${p.tall ? 'max-h-[460px] w-auto' : 'max-h-[380px]'}`}
                  />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      )}
      {proto && (
        <Reveal className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-teal-line bg-teal-tint text-teal">
                <PenTool size={18} aria-hidden />
              </span>
              <div>
                <p className="font-semibold text-ink">Original Figma prototype</p>
                <p className="text-[13.5px] text-muted">The high-fidelity, clickable prototype used in usability testing.</p>
              </div>
            </div>
            <a href={proto} target="_blank" rel="noreferrer" className="btn-secondary !text-[14px]">
              Open in Figma <ArrowUpRight size={15} aria-hidden />
            </a>
          </div>
          {!IS_PREVIEW && (
            <div className="aspect-video w-full bg-subtle">
              <iframe
                title={`${c.title} Figma prototype`}
                src={`https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(proto)}`}
                className="h-full w-full"
                loading="lazy"
                allowFullScreen
              />
            </div>
          )}
        </Reveal>
      )}
      {media.length > 0 && process.length > 0 && (
        <Reveal className="max-w-[720px]">
          <h3 className="text-[22px] font-bold leading-tight sm:text-[24px]">Final screens</h3>
        </Reveal>
      )}
      {media.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {media.map((m) => (
            <Reveal key={m.src} className="card overflow-hidden">
              {m.type === 'video' ? (
                <video src={m.src} className="w-full" autoPlay muted loop playsInline aria-label={m.caption} />
              ) : (
                <img src={m.src} alt={m.caption} className="w-full" loading="lazy" />
              )}
              <p className="border-t border-line px-4 py-3 text-[13.5px] text-muted">{m.caption}</p>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  )
}

export default function CaseStudyPage() {
  const { slug } = useParams()
  const c = CASES[slug as Slug]
  if (!c) return <Navigate to="/" replace />
  const next = CASES[c.next]
  const isEn = c.slug === 'enlighten-me'
  const isAuto = c.slug === 'pharmacy-automation'

  return (
    <Page>
      <div className="case-glass">
      {/* Hero */}
      <section className="page pb-10 pt-8 sm:pt-12">
        <Reveal>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav aria-label="Breadcrumb" className="text-[14px] text-muted">
              <Link to="/" className="inline-flex min-h-[44px] items-center hover:text-ink">
                Home
              </Link>
              <span className="mx-2" aria-hidden>
                /
              </span>
              <Link to="/" state={{ scrollTo: 'selected-work' }} className="inline-flex min-h-[44px] items-center hover:text-ink">
                Work
              </Link>
              <span className="mx-2" aria-hidden>
                /
              </span>
              <span className="text-ink" aria-current="page">
                Case Study {c.index}
              </span>
            </nav>
            <p className="inline-flex items-center gap-2 glass-inner rounded-full border border-line bg-surface px-3 py-1.5 text-[12.5px] text-body">
              <ShieldCheck size={14} className="shrink-0 text-teal" aria-hidden />
              {c.disclaimer ?? 'Production workflows and interfaces recreated with anonymized synthetic data in compliance with HIPAA.'}
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.05} className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip border-teal-line bg-teal-tint text-teal">{c.label}</span>
              <span className="label">Case Study {c.index}</span>
            </div>
            <h1 className="mt-4 text-[34px] font-bold leading-[1.08] sm:text-[46px]">{c.title}</h1>
            <p className="mt-2 font-display text-[19px] font-semibold text-body sm:text-[21px]">{c.subtitle}</p>
            <p className="mt-5 max-w-[62ch] text-[17px]">{c.lede}</p>
          </div>
          <dl className="card grid content-start gap-4 p-5 lg:col-span-4">
            {c.meta.map((m) => (
              <div key={m.k}>
                <dt className="label">{m.k}</dt>
                <dd className="mt-0.5 text-[14.5px] font-medium text-ink">{m.v}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      <ProofStrip items={c.metrics} glass />

      <SubNav sections={isEn ? ENLIGHTEN_SECTIONS : isAuto ? AUTOMATION_SECTIONS : SECTIONS} />

      {isEn ? (
        <EnlightenBody c={c} />
      ) : isAuto ? (
        <AutomationBody c={c} />
      ) : (
        <>
          {/* 01 */}
          <section id="problem" className="page pt-16" style={{ scrollMarginTop: 130 }}>
            <SectionHead n="01" title="Operational & clinical friction" />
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
          </section>

          {/* 02 */}
          <section id="architecture" className="page pt-20" style={{ scrollMarginTop: 130 }}>
            <SectionHead
              n="02"
              title="Workflow architecture"
              intro="Toggle between the legacy flow and the redesigned system, then see what runs above and below the interface."
            />
            <Reveal>
              <BeforeAfter c={c} />
            </Reveal>
            <Surface c={c} />
          </section>

          {/* 03 */}
          <section id="executions" className="page pt-20" style={{ scrollMarginTop: 130 }}>
            <SectionHead n="03" title={c.executionTitle} intro={c.executionIntro} />
            <Reveal>{SANDBOX[c.slug]?.(c)}</Reveal>
            <DesignArtifacts c={c} />
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {c.executionNotes.map((n, i) => (
                <Reveal key={n.title} delay={i * 0.06} className="border-t-2 border-teal pt-4">
                  <h3 className="text-[16.5px] font-semibold">{n.title}</h3>
                  <p className="mt-1.5 text-[15px]">{n.body}</p>
                </Reveal>
              ))}
            </div>
          </section>
        </>
      )}

      {/* 04 */}
      <section id="impact" className="page pt-20" style={{ scrollMarginTop: 130 }}>
        <SectionHead n={isAuto ? '06' : isEn ? '05' : '04'} title={isEn ? 'Outcomes & learnings' : isAuto ? 'Results and trade-offs' : c.nextSteps.length ? 'Outcomes, trade-offs & next steps' : 'Outcomes & trade-offs'} />
        <div className="grid gap-4 md:grid-cols-3">
          {c.outcomes.map((o, i) => (
            <Reveal key={o.title} delay={i * 0.06} className="card p-6">
              <p className="font-mono text-[11px] font-semibold text-teal">{isAuto ? 'RESULT' : 'OUTCOME'} {String(i + 1).padStart(2, '0')}</p>
              <h3 className="mt-2 text-[18px] font-semibold">{o.title}</h3>
              <p className="mt-2 text-[15px]">{o.body}</p>
            </Reveal>
          ))}
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-12">
          <Reveal className={`card p-6 ${c.nextSteps.length ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
            <p className="label">{isEn ? 'Design trade-offs' : isAuto ? 'What I gave up' : 'Technical trade-offs'}</p>
            <dl className={`mt-4 ${c.nextSteps.length ? 'space-y-4' : 'grid gap-6 md:grid-cols-2'}`}>
              {c.tradeoffs.map((t) => (
                <div key={t.title}>
                  <dt className="font-semibold text-ink">{t.title}</dt>
                  <dd className="mt-1 text-[15px]">{t.body}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          {c.nextSteps.length > 0 && (
            <Reveal delay={0.06} className="glass-accent rounded-2xl border border-teal-line bg-teal-tint p-6 lg:col-span-5">
              <p className="label text-teal">Next steps</p>
              <ul className="mt-4 space-y-3">
                {c.nextSteps.map((s) => (
                  <li key={s} className="flex gap-2.5 text-[15px] text-ink">
                    <ArrowRight size={16} className="mt-1 shrink-0 text-teal" aria-hidden />
                    {s}
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </div>

        <Reveal className="mt-16">
          <Link
            to={`/work/${next.slug}`}
            className="glow-hover group card flex flex-col gap-4 p-6 transition-[border-color,transform] duration-[250ms] ease-calm hover:-translate-y-1 hover:border-teal sm:flex-row sm:items-center sm:justify-between sm:p-8"
          >
            <div>
              <p className="label">Next case study · {next.index}</p>
              <p className="mt-2 font-display text-[22px] font-bold tracking-tightest text-ink sm:text-[26px]">{next.title}</p>
              <p className="mt-1 text-[15px]">{next.subtitle}</p>
            </div>
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-line text-ink transition-colors duration-[250ms] group-hover:border-teal group-hover:bg-teal group-hover:text-on-teal">
              <ArrowRight size={20} aria-hidden />
            </span>
          </Link>
        </Reveal>
      </section>
      </div>
    </Page>
  )
}
