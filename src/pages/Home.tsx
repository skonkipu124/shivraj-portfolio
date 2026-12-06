import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import portrait from '../assets/shivraj-portrait.webp'
import Page from '../components/Page'
import ProofStrip from '../components/ProofStrip'
import { AuthcarePreview, EnlightenPreview, PharmacyPreview } from '../components/previews/Previews'
import { CASES, CASE_ORDER, type Slug } from '../data/cases'
import { EASE, Reveal, VIEWPORT } from '../lib/motion'

const KPIS = [
  { value: 'M.Sc. UX/UI', label: 'Interaction Design & HCI Graduate' },
  { value: '7+ Years', label: 'Product Design, UI Systems & Prototyping' },
  { value: '4 Locations', label: 'Multi-Site Healthcare Web & Ops Interfaces' },
  { value: 'End-to-End', label: 'UX Research, Figma Systems & React UI' },
]

const PREVIEW: Record<Slug, () => ReactNode> = {
  authcare: () => <AuthcarePreview />,
  'pharmacy-automation': () => <PharmacyPreview />,
  'enlighten-me': () => <EnlightenPreview />,
}

function WorkCard({ slug, index, total, progress }: { slug: Slug; index: number; total: number; progress: MotionValue<number> }) {
  const c = CASES[slug]
  const reduce = useReducedMotion()
  // as later cards slide over, earlier cards settle back slightly (depth cue)
  const target = 1 - (total - 1 - index) * 0.04
  const scale = useTransform(progress, [index / total, 1], [1, reduce ? 1 : target])
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.45, ease: EASE }}
      whileHover={{ y: -4 }}
      style={{ scale, transformOrigin: 'top center' }}
      className="glow-hover group grid grid-cols-1 overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_-12px_40px_-24px_rgba(17,24,39,0.25)] dark:shadow-[0_-16px_50px_-20px_rgba(0,0,0,0.8)] transition-colors duration-[250ms] ease-calm hover:border-teal lg:grid-cols-12"
    >
      <div className="flex items-center border-b border-line bg-subtle p-4 sm:p-6 lg:col-span-7 lg:border-b-0 lg:border-r">
        <div className="w-full transition-shadow duration-[250ms] ease-calm group-hover:shadow-[0_18px_40px_-24px_rgba(15,118,110,0.45)] dark:group-hover:shadow-[0_18px_50px_-20px_rgba(122,162,255,0.35)] rounded-xl">
          {PREVIEW[slug]()}
        </div>
      </div>
      <div className="flex flex-col p-6 sm:p-8 lg:col-span-5">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[13px] font-semibold text-teal">{c.index}</span>
          <span className="chip border-line bg-subtle text-muted">
            {c.label === 'Live Production Workflow & Internal Tool' ? 'Live production' : 'Concept & prototype'}
          </span>
        </div>
        <p className="label mt-4 leading-relaxed">{c.tag}</p>
        <h3 className="mt-2 text-[22px] font-bold leading-[1.2] sm:text-[24px]">
          {c.title}
          {c.slug !== 'pharmacy-automation' && <span className="text-body">: {c.subtitle}</span>}
        </h3>
        <p className="mt-3 text-[15.5px]">{c.summary}</p>
        <ul className="mt-5 space-y-2.5 border-t border-line pt-5">
          {c.bullets.map((b) => {
            const isRole = b.startsWith('Role:')
            return (
              <li key={b} className={`flex gap-2.5 text-[14.5px] leading-snug ${isRole ? 'text-muted' : 'text-ink'}`}>
                <span className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full ${isRole ? 'bg-line' : 'bg-teal'}`} aria-hidden />
                <span>{b}</span>
              </li>
            )
          })}
        </ul>
        <div className="mt-auto pt-6">
          <Link
            to={`/work/${c.slug}`}
            className="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-xl border border-teal-line bg-teal-tint px-5 text-[15.5px] font-semibold text-teal transition-colors duration-[250ms] ease-calm hover:border-teal hover:bg-teal hover:text-on-teal dark:border-teal/50 dark:bg-teal/5 dark:hover:bg-teal"
            aria-label={`Read case study: ${c.title}`}
          >
            Read Case Study
            <ArrowRight size={18} className="transition-transform duration-[250ms] ease-calm group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>
      </div>
    </motion.article>
  )
}

/** Scroll-stacking deck: on large screens each card pins below the nav and the next slides over it. */
function StackedWork() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  return (
    <div ref={ref} className="space-y-8 lg:space-y-16 lg:pb-8">
      {CASE_ORDER.map((s, i) => (
        <div key={s} className="[@media(min-width:1024px)_and_(min-height:840px)]:sticky" style={{ top: 100 + i * 28 }}>
          <WorkCard slug={s} index={i} total={CASE_ORDER.length} progress={scrollYProgress} />
        </div>
      ))}
    </div>
  )
}

export default function Home() {
  return (
    <Page>
      <div className="relative">
      <div className="hero-grid pointer-events-none absolute inset-0 -top-[68px]" aria-hidden />
      <section className="page relative grid items-center gap-12 pb-16 pt-14 sm:pb-24 sm:pt-20 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
        <Reveal>
          <p className="inline-flex items-center gap-2 rounded-full border border-teal-line bg-teal-tint px-3.5 py-1.5 text-[13.5px] font-medium text-teal">
            <span className="relative flex h-2 w-2" aria-hidden>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal opacity-30 motion-reduce:hidden" />
              <span className="glow-dot relative inline-flex h-2 w-2 rounded-full bg-teal" />
            </span>
            Open to Full-Time Healthcare Product Engineer &amp; UX/UI Designer Roles
          </p>
        </Reveal>
        <Reveal delay={0.06}>
          <h1 className="mt-7 max-w-[900px] text-[38px] font-bold leading-[1.06] sm:text-[52px] lg:text-[54px] xl:text-[58px]">
            I design and engineer calm, error-resistant web systems for healthcare.
          </h1>
        </Reveal>
        <Reveal delay={0.12}>
          <p className="mt-6 max-w-[62ch] text-[17px] sm:text-[18px]">
            Healthcare Product Engineer and UX/UI Designer with an M.Sc. in UX/UI &amp; Interaction Design and 7+ years of
            experience building human-centered interfaces, design systems, and automated clinical workflows.
          </p>
        </Reveal>
        <Reveal delay={0.18} className="mt-9 flex flex-wrap gap-3">
          <button
            onClick={() => document.getElementById('selected-work')?.scrollIntoView({ behavior: 'smooth' })}
            className="btn-primary"
          >
            Explore Selected Work <ArrowDown size={16} aria-hidden />
          </button>
          <Link to="/about" className="btn-secondary">
            About My Background <ArrowRight size={16} aria-hidden />
          </Link>
        </Reveal>
        </div>

        <Reveal delay={0.12} className="mx-auto w-full max-w-[380px] lg:col-span-5 lg:max-w-none">
          <figure className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] border border-line bg-gradient-to-b from-teal-tint to-surface dark:border-teal/20 dark:bg-none">
              {/* dark edition: navy light source behind the portrait */}
              <div
                className="absolute inset-0 hidden dark:block"
                style={{
                  background:
                    'radial-gradient(70% 55% at 50% 38%, rgba(48, 84, 210, 0.55), rgba(22, 36, 110, 0.35) 55%, rgba(11, 12, 16, 0.2) 100%), linear-gradient(180deg, #121833, #0B0C10)',
                }}
                aria-hidden
              />
              {/* light edition: soft hairline rings */}
              <div
                className="absolute left-1/2 top-[34%] h-[78%] w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-teal-line dark:border-teal/15"
                aria-hidden
              />
              <img
                src={portrait}
                alt="Portrait of Shivraj Konkipudi"
                width={560}
                height={656}
                className="absolute inset-x-0 bottom-0 mx-auto h-[94%] w-auto max-w-none object-contain"
                decoding="async"
              />
            </div>
            <figcaption className="card absolute -bottom-5 left-4 right-4 flex items-center justify-between gap-3 px-4 py-3 shadow-[0_16px_40px_-20px_rgba(17,24,39,0.35)] sm:left-6 sm:right-auto">
              <span>
                <span className="block font-display text-[15px] font-bold tracking-tightest text-ink">Shivraj Konkipudi</span>
                <span className="block text-[12.5px] text-muted">Healthcare Product Engineer · UX/UI</span>
              </span>
              <span className="chip shrink-0 border-teal-line bg-teal-tint text-teal">M.Sc. UX/UI</span>
            </figcaption>
          </figure>
        </Reveal>
      </section>
      </div>

      <ProofStrip items={KPIS} />

      <section id="selected-work" className="page pt-20 sm:pt-28">
        <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label text-teal">Selected Work</p>
            <h2 className="mt-2 text-[30px] font-bold leading-tight sm:text-[36px]">Three clinical systems, built end to end</h2>
          </div>
          <p className="max-w-[44ch] text-[15px] text-muted">
            Every preview is a working React component populated with synthetic healthcare data. Hover or interact to explore.
          </p>
        </Reveal>
        <StackedWork />
      </section>
    </Page>
  )
}
