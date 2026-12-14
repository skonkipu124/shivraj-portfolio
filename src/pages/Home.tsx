import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { ArrowDown, ArrowRight, Code2, LayoutGrid, Stethoscope } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import portrait from '../assets/shivraj-portrait.webp'
import Page from '../components/Page'
import ProofStrip from '../components/ProofStrip'
import { AuthcarePreview, EnlightenPreview, PharmacyPreview } from '../components/previews/Previews'
import InViewVideo from '../components/InViewVideo'
import enVideo from '../assets/enlighten-me/brand-video.mp4'
import enVideoPoster from '../assets/enlighten-me/brand-poster.jpg'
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
      {slug === 'enlighten-me' ? (
        <div className="relative aspect-video overflow-hidden border-b border-line bg-[#120A24] lg:col-span-7 lg:aspect-auto lg:min-h-[400px] lg:border-b-0 lg:border-r">
          <InViewVideo
            src={enVideo}
            poster={enVideoPoster}
            className="absolute inset-0 h-full w-full object-cover"
            label="EnlightenME brand video showing the homepage, AI buddy customization, and chat"
          />
        </div>
      ) : (
        <div className="flex items-center border-b border-line bg-subtle p-4 sm:p-5 lg:col-span-7 lg:border-b-0 lg:border-r">
          <div className="w-full transition-shadow duration-[250ms] ease-calm group-hover:shadow-[0_18px_40px_-24px_rgba(15,118,110,0.45)] dark:group-hover:shadow-[0_18px_50px_-20px_rgba(122,162,255,0.35)] rounded-xl">
            {PREVIEW[slug]()}
          </div>
        </div>
      )}
      <div className="flex flex-col p-6 sm:p-7 lg:col-span-5">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[13px] font-semibold text-teal">{c.index}</span>
          <span className="chip border-line bg-subtle text-muted">
            {c.label === 'Live Production Workflow & Internal Tool' ? 'Live production' : 'Concept & prototype'}
          </span>
        </div>
        <h3 className="mt-4 text-[22px] font-bold leading-[1.2] sm:text-[24px]">{c.title}</h3>
        {c.slug !== 'pharmacy-automation' && <p className="mt-1 text-[14.5px] font-medium leading-snug text-muted">{c.subtitle}</p>}
        <p className="mt-3 text-[15px] leading-relaxed">{c.teaser}</p>
        <p className="mt-3 text-[13.5px] text-muted">
          <span className="font-semibold text-ink">Role:</span> {c.card.role}
        </p>
        <dl className="mt-4 grid grid-cols-3 gap-2" aria-label="Key numbers">
          {c.card.metrics.map((m) => (
            <div key={m.label} className="rounded-xl border border-line bg-subtle px-3 py-2.5">
              <dt className="sr-only">{m.label}</dt>
              <dd className="text-[15px] font-bold leading-tight text-teal sm:text-[17px]">{m.value}</dd>
              <dd className="mt-0.5 text-[12px] leading-snug text-muted">{m.label}</dd>
            </div>
          ))}
        </dl>
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Tools">
          {c.card.stack.map((h) => (
            <li key={h} className="rounded-full border border-line bg-subtle px-2.5 py-1 text-[12.5px] font-medium text-body">
              {h}
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-5">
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
    <div ref={ref} className="space-y-8 lg:space-y-20 lg:pb-10">
      {CASE_ORDER.map((s, i) => (
        <div key={s} className="[@media(min-width:1024px)_and_(min-height:620px)]:sticky" style={{ top: 92 + i * 24 }}>
          <WorkCard slug={s} index={i} total={CASE_ORDER.length} progress={scrollYProgress} />
        </div>
      ))}
    </div>
  )
}

/** Desktop keeps the sticky deck; phones and short screens get the pinned scroll stack. */
const DESKTOP_STACK = '(min-width: 1024px) and (min-height: 620px)'
function useDesktopStack() {
  const [desktop, setDesktop] = useState(() => typeof window !== 'undefined' && window.matchMedia(DESKTOP_STACK).matches)
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_STACK)
    const on = () => setDesktop(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return desktop
}

function MobileWorkCard({ slug }: { slug: Slug }) {
  const c = CASES[slug]
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_-10px_36px_-18px_rgba(17,24,39,0.3)] dark:shadow-[0_-14px_44px_-16px_rgba(0,0,0,0.85)]">
      {slug === 'enlighten-me' ? (
        <div className="relative min-h-[84px] flex-1 overflow-hidden border-b border-line bg-[#120A24]">
          <InViewVideo
            src={enVideo}
            poster={enVideoPoster}
            className="absolute inset-0 h-full w-full object-cover"
            label="EnlightenME brand video showing the homepage, AI buddy customization, and chat"
          />
        </div>
      ) : (
        <div className="relative min-h-[84px] flex-1 overflow-hidden border-b border-line bg-subtle p-3">
          <div className="pointer-events-none origin-top">{PREVIEW[slug]()}</div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-subtle to-transparent" aria-hidden />
        </div>
      )}
      <div className="flex shrink-0 flex-col px-5 pb-5 pt-4">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[12.5px] font-semibold text-teal">{c.index}</span>
          <span className="chip border-line bg-subtle text-muted">
            {c.label === 'Live Production Workflow & Internal Tool' ? 'Live production' : 'Concept & prototype'}
          </span>
        </div>
        <h3 className="mt-2 text-[20px] font-bold leading-[1.2] [@media(max-height:700px)]:text-[18px]">{c.title}</h3>
        <p className="mt-1.5 line-clamp-2 text-[14px] leading-snug [@media(max-height:700px)]:hidden">{c.teaser}</p>
        <p className="mt-2 text-[12.5px] text-muted">
          <span className="font-semibold text-ink">Role:</span> {c.card.role}
        </p>
        <dl className="mt-3 grid grid-cols-3 gap-2" aria-label="Key numbers">
          {c.card.metrics.map((m) => (
            <div key={m.label} className="rounded-lg border border-line bg-subtle px-2.5 py-2">
              <dt className="sr-only">{m.label}</dt>
              <dd className="text-[14.5px] font-bold leading-tight text-teal">{m.value}</dd>
              <dd className="mt-0.5 text-[11px] leading-snug text-muted">{m.label}</dd>
            </div>
          ))}
        </dl>
        <Link
          to={`/work/${c.slug}`}
          className="mt-3.5 flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl border border-teal-line bg-teal-tint px-4 text-[15px] font-semibold text-teal active:bg-teal active:text-on-teal dark:border-teal/50 dark:bg-teal/5"
          aria-label={`Read case study: ${c.title}`}
        >
          Read Case Study
          <ArrowRight size={18} aria-hidden />
        </Link>
      </div>
    </article>
  )
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/** One card of the phone stack: slides up and expands in, then compresses and tucks up behind the next. */
function MobileStackLayer({ slug, i, progress }: { slug: Slug; i: number; progress: MotionValue<number> }) {
  // t runs 0 → n-1; each hand-off happens between k+0.15 and k+0.85, holding still around whole numbers
  const keys = [i - 0.85, i - 0.15, i + 0.15, i + 0.85, i + 1.15, i + 1.85]
  const y = useTransform(progress, keys, ['105%', '0%', '0%', '-14px', '-14px', '-26px'], { ease })
  const scale = useTransform(progress, keys, [0.94, 1, 1, 0.9, 0.9, 0.82], { ease })
  const shade = useTransform(progress, keys, [0, 0, 0, 0.28, 0.28, 0.45], { ease })
  return (
    <motion.div className="absolute inset-0" style={{ y, scale, zIndex: i, transformOrigin: 'top center' }}>
      <MobileWorkCard slug={slug} />
      <motion.div className="pointer-events-none absolute inset-0 rounded-2xl bg-canvas" style={{ opacity: shade }} aria-hidden />
    </motion.div>
  )
}

/**
 * Phones: one swipe = one card. A fling that reaches the stack stops on the first card;
 * inside the stack each swipe glides to the next (or previous) card, and swiping past
 * either end hands scrolling back to the page.
 */
function useSwipeSteps(ref: React.RefObject<HTMLDivElement | null>, n: number, enabled: boolean) {
  useEffect(() => {
    if (!enabled || !window.matchMedia('(pointer: coarse)').matches) return
    const root = document.documentElement
    let animating = false
    let raf = 0
    let startY = 0
    let fired = false
    let touching = false
    let lastY = window.scrollY
    let lastTouch = -1e9 // only catch flings, never programmatic jumps (anchors, scroll restore)

    const stops = () => {
      const el = ref.current
      if (!el) return null
      const top = el.getBoundingClientRect().top + window.scrollY
      const travel = el.offsetHeight - window.innerHeight
      return Array.from({ length: n }, (_, k) => Math.round(top + (travel * k) / (n - 1)))
    }
    const inZone = (y: number, p: number[]) => y >= p[0] - 2 && y <= p[n - 1] + 2

    // kill native momentum: hold the page still for a moment (iOS ignores a single scrollTo mid-fling)
    let lockY: number | null = null
    let lockTimer = 0
    const halt = (y: number) => {
      lockY = y
      root.style.overflow = 'hidden'
      window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior })
      window.clearTimeout(lockTimer)
      lockTimer = window.setTimeout(() => {
        root.style.overflow = ''
        window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior })
        lockY = null
        lastY = window.scrollY
      }, 280)
    }

    const glide = (to: number) => {
      cancelAnimationFrame(raf)
      const from = window.scrollY
      const dist = to - from
      const dur = 620
      const t0 = performance.now()
      animating = true
      root.style.scrollBehavior = 'auto'
      const tick = (now: number) => {
        const t = Math.min(1, (now - t0) / dur)
        window.scrollTo(0, from + dist * ease(t))
        if (t < 1) raf = requestAnimationFrame(tick)
        else {
          animating = false
          root.style.scrollBehavior = ''
          lastY = window.scrollY
        }
      }
      raf = requestAnimationFrame(tick)
    }

    const step = (dir: 1 | -1) => {
      const p = stops()
      if (!p) return
      const y = window.scrollY
      let idx = 0
      for (let k = 0; k < n; k++) if (Math.abs(p[k] - y) < Math.abs(p[idx] - y)) idx = k
      const next = idx + dir
      if (next < 0) glide(p[0] - Math.round(window.innerHeight * 0.55))
      else if (next >= n) glide(p[n - 1] + Math.round(window.innerHeight * 0.55))
      else glide(p[next])
    }

    const onStart = (e: TouchEvent) => {
      touching = true
      lastTouch = performance.now()
      startY = e.touches[0].clientY
      fired = false
    }
    const onMove = (e: TouchEvent) => {
      const p = stops()
      if (!p) return
      if (animating || lockY !== null) {
        e.preventDefault()
        return
      }
      if (!inZone(window.scrollY, p)) return
      e.preventDefault()
      const dy = startY - e.touches[0].clientY
      if (!fired && Math.abs(dy) > 28) {
        fired = true
        step(dy > 0 ? 1 : -1)
      }
    }
    const onEnd = () => {
      touching = false
      lastTouch = performance.now()
    }
    // a fast fling from outside: stop exactly on the first (or last) card
    const onScroll = () => {
      const y = window.scrollY
      if (lockY !== null) {
        if (Math.abs(y - lockY) > 1) window.scrollTo({ top: lockY, behavior: 'instant' as ScrollBehavior })
        return
      }
      if (!animating && (touching || performance.now() - lastTouch < 2500)) {
        const p = stops()
        if (p) {
          if (lastY < p[0] - 2 && y > p[0] + 2) halt(p[0])
          else if (lastY > p[n - 1] + 2 && y < p[n - 1] - 2) halt(p[n - 1])
          else if (!touching && inZone(y, p)) {
            // momentum that started inside the zone: settle on the nearest card
            let idx = 0
            for (let k = 0; k < n; k++) if (Math.abs(p[k] - y) < Math.abs(p[idx] - y)) idx = k
            if (Math.abs(p[idx] - y) > 2) glide(p[idx])
          }
        }
      }
      lastY = window.scrollY
    }

    window.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: false })
    window.addEventListener('touchend', onEnd, { passive: true })
    window.addEventListener('touchcancel', onEnd, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(lockTimer)
      root.style.overflow = ''
      root.style.scrollBehavior = ''
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', onEnd)
      window.removeEventListener('touchcancel', onEnd)
      window.removeEventListener('scroll', onScroll)
    }
  }, [ref, n, enabled])
}

function MobileStack() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const n = CASE_ORDER.length
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  // JS-side mapping to card steps (0 → n-1); keeps keyframes free of the native scroll-timeline path
  const step = useTransform(scrollYProgress, (v) => v * (n - 1))
  useSwipeSteps(ref, n, !reduce)
  if (reduce) {
    return (
      <div className="space-y-6">
        {CASE_ORDER.map((s) => (
          <div key={s} className="h-[min(720px,calc(100svh-100px))]">
            <MobileWorkCard slug={s} />
          </div>
        ))}
      </div>
    )
  }
  return (
    <div ref={ref} className="relative" style={{ height: `${n * 95}svh` }}>
      <div className="sticky top-[68px] h-[calc(100svh-68px)] pb-4 pt-9 [@media(max-height:700px)]:pb-3 [@media(max-height:700px)]:pt-7">
        <motion.div
          className="relative h-full"
          initial={{ opacity: 0, y: 48, scale: 0.94 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          {CASE_ORDER.map((s, i) => (
            <MobileStackLayer key={s} slug={s} i={i} progress={step} />
          ))}
        </motion.div>
      </div>
    </div>
  )
}

const HERO_TAGS = [
  { label: 'Clinical Workflows', Icon: Stethoscope, pos: 'left-[-2%] top-[10%] sm:left-[-10%] sm:top-[18%]', delay: 0 },
  { label: 'Design Systems', Icon: LayoutGrid, pos: 'right-[-2%] top-[66%] sm:right-[-8%] sm:top-[50%]', delay: 1.2 },
  { label: 'React + TypeScript', Icon: Code2, pos: 'left-[2%] top-[84%] sm:left-[-4%] sm:top-[80%]', delay: 2.4 },
]

/** Portrait in a circular cutout, with domain tags floating around it. */
function HeroPortrait() {
  const reduce = useReducedMotion()
  return (
    <figure className="relative mx-auto aspect-square w-full max-w-[420px]">
      <div className="absolute inset-[6%] overflow-hidden rounded-full">
        <img
          src={portrait}
          alt="Shivraj Konkipudi"
          width={640}
          height={640}
          decoding="async"
          className="h-full w-full rounded-full object-cover"
        />
      </div>

      {HERO_TAGS.map((t) => (
        <motion.div
          key={t.label}
          className={`absolute ${t.pos} z-10`}
          animate={reduce ? undefined : { y: [0, -6, 0] }}
          transition={{ duration: 5, ease: 'easeInOut', repeat: Infinity, delay: t.delay }}
        >
          <span className="flex items-center gap-2 rounded-full border border-line bg-surface/95 py-1.5 pl-1.5 pr-3.5 text-[13px] font-semibold text-ink shadow-[0_12px_30px_-14px_rgba(17,24,39,0.35)] backdrop-blur-sm dark:shadow-[0_12px_30px_-12px_rgba(0,0,0,0.7)]">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-tint text-teal">
              <t.Icon size={14} aria-hidden />
            </span>
            {t.label}
          </span>
        </motion.div>
      ))}
    </figure>
  )
}

export default function Home() {
  const desktopStack = useDesktopStack()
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

        <Reveal delay={0.12} className="mx-auto w-full max-w-[400px] lg:col-span-5 lg:max-w-none">
          <HeroPortrait />
        </Reveal>
      </section>
      </div>

      <ProofStrip items={KPIS} />

      <section id="selected-work" className="page pt-20 sm:pt-28">
        <div className="relative isolate py-10 sm:py-14">
          {/* bottom layer: soft colour glows */}
          <div className="pointer-events-none absolute inset-x-0 -inset-y-10 -z-20 overflow-hidden lg:-inset-x-16" aria-hidden>
            <span className="work-glow work-glow-a" />
            <span className="work-glow work-glow-b" />
            <span className="work-glow work-glow-c" />
          </div>
          {/* middle layer: frosted glass panel */}
          <div className="work-glass pointer-events-none absolute -inset-x-3 inset-y-0 -z-10 rounded-[28px] sm:-inset-x-8 sm:rounded-[36px]" aria-hidden />
          {/* top layer: heading and cards */}
          <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label text-teal">Selected Work</p>
              <h2 className="mt-2 text-[30px] font-bold leading-tight sm:text-[36px]">Three clinical systems, built end to end</h2>
            </div>
            <p className="max-w-[44ch] text-[15px] text-muted">
              Every preview is a working React component populated with synthetic healthcare data. Hover or interact to explore.
            </p>
          </Reveal>
          {desktopStack ? <StackedWork /> : <MobileStack />}
        </div>
      </section>
    </Page>
  )
}
