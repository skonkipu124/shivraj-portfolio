import { ArrowRight, ShieldCheck } from 'lucide-react'
import type { ComponentType } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import Page from '../components/Page'
import ProofStrip from '../components/ProofStrip'
import AuthcareBody, { AUTHCARE_SECTIONS } from '../components/authcare/AuthcareBody'
import AutomationBody, { AUTOMATION_SECTIONS } from '../components/automation/AutomationBody'
import { SectionHead, SubNav, type NavSection } from '../components/case/CaseParts'
import EnlightenBody, { ENLIGHTEN_SECTIONS } from '../components/enlighten/EnlightenBody'
import { CASES, type CaseStudy, type Slug } from '../data/cases'
import { Reveal } from '../lib/motion'
import { usePageMeta } from '../lib/usePageMeta'

/** Each case study tells its story its own way; the hero, outcomes and footer link are shared. */
const STORY: Record<Slug, { sections: NavSection[]; Body: ComponentType<{ c: CaseStudy }>; impactTitle: string }> = {
  authcare: { sections: AUTHCARE_SECTIONS, Body: AuthcareBody, impactTitle: 'Outcomes, trade\u2011offs & next steps' },
  'pharmacy-automation': { sections: AUTOMATION_SECTIONS, Body: AutomationBody, impactTitle: 'Results & trade-offs' },
  'enlighten-me': { sections: ENLIGHTEN_SECTIONS, Body: EnlightenBody, impactTitle: 'Outcomes & learnings' },
}

export default function CaseStudyPage() {
  const { slug } = useParams()
  const c: CaseStudy | undefined = CASES[slug as Slug]
  usePageMeta(c && `${c.title} case study`, c?.summary ?? '')
  if (!c) return <Navigate to="/" replace />
  const others = Object.values(CASES).filter((o) => o.slug !== c.slug)
  const { sections, Body, impactTitle } = STORY[c.slug]
  const isEn = c.slug === 'enlighten-me'
  const isAuto = c.slug === 'pharmacy-automation'

  return (
    <Page>
      <div className="case-glass">
      {/* Hero */}
      <section className="page pb-10 pt-8 sm:pt-12 short:!pb-6 short:!pt-4">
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

        <Reveal delay={0.05} className="mt-8 grid gap-8 short:!mt-4 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip border-teal-line bg-teal-tint text-teal">{c.label}</span>
              <span className="label">Case Study {c.index}</span>
            </div>
            <h1 className="mt-4 text-[34px] font-bold leading-[1.08] short:!text-[40px] sm:text-[46px]">{c.title}</h1>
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

      <SubNav sections={sections} />

      <Body c={c} />

      {/* Outcomes, always the last section */}
      <section id="impact" className="page pt-20" style={{ scrollMarginTop: 68 }}>
        <SectionHead n={sections[sections.length - 1].n} title={impactTitle} />
        <div className="grid gap-4 md:grid-cols-3">
          {c.outcomes.map((o, i) => (
            <Reveal key={o.title} delay={i * 0.06} className="card p-6">
              <p className="font-mono text-[12px] font-semibold text-teal">{isAuto ? 'RESULT' : 'OUTCOME'} {String(i + 1).padStart(2, '0')}</p>
              <h3 className="mt-2 text-[18px] font-semibold">{o.title}</h3>
              <p className="mt-2 text-[15px]">{o.body}</p>
            </Reveal>
          ))}
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-12">
          <Reveal className={`card p-6 ${c.nextSteps.length ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
            <p className="label">{isEn ? 'Design trade-offs' : 'Trade-offs'}</p>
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

        <nav aria-labelledby="more-work" className="mt-16">
          <h2 id="more-work" className="text-[22px] font-bold sm:text-[26px]">
            More case studies
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {others.map((o, i) => (
              <Reveal key={o.slug} delay={i * 0.06}>
                <Link
                  to={`/work/${o.slug}`}
                  className="glow-hover group card flex h-full items-center justify-between gap-4 p-6 transition-[border-color,transform] duration-[250ms] ease-calm hover:-translate-y-1 hover:border-teal"
                >
                  <div>
                    <p className="label">Case study · {o.index}</p>
                    <p className="mt-2 font-display text-[20px] font-bold leading-tight tracking-tightest text-ink sm:text-[22px]">{o.title}</p>
                    <p className="mt-1 text-[15px]">{o.subtitle}</p>
                  </div>
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-line text-ink transition-colors duration-[250ms] group-hover:border-teal group-hover:bg-teal group-hover:text-on-teal">
                    <ArrowRight size={20} aria-hidden />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </nav>
      </section>
      </div>
    </Page>
  )
}
