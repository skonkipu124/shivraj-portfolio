import { m, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { ArrowDown, ArrowRight, Code2, LayoutGrid, LifeBuoy, ListChecks, MapPin, PenLine, Stethoscope, Timer, type LucideIcon } from 'lucide-react'
import { Fragment, useEffect, useLayoutEffect, useRef, type CSSProperties, type FocusEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import portrait from '../assets/shivraj-portrait.webp'
import Page from '../components/Page'
import ProofStrip from '../components/ProofStrip'
import { AuthcarePreview } from '../components/previews/Previews'
import InViewVideo from '../components/InViewVideo'
import MergeCirclesIcon from '../components/icons/MergeCirclesIcon'
import NudgeIcon from '../components/icons/NudgeIcon'
import TwoToOneIcon from '../components/icons/TwoToOneIcon'
import CycleIcon from '../components/icons/CycleIcon'
import TwoRoundsIcon from '../components/icons/TwoRoundsIcon'
import FlipCalendarIcon from '../components/icons/FlipCalendarIcon'
import enVideo from '../assets/enlighten-me/brand-video.mp4'
import enVideoPoster from '../assets/enlighten-me/brand-poster.jpg'
import rxVideo from '../assets/pharmacy/delivery-loop.mp4'
import rxVideoPoster from '../assets/pharmacy/delivery-loop-poster.jpg'
import { GitHubLink } from '../components/ContactActions'
import { SITE } from '../config'
import { CASE_ACCENT, CASES, CASE_ORDER, type Slug } from '../data/cases'
import { EASE, Reveal, VIEWPORT } from '../lib/motion'
import { useMedia } from '../lib/useMedia'
import { usePageMeta } from '../lib/usePageMeta'

const KPIS = [
  { value: 'M.Sc. UX/UI', label: 'Interaction Design & HCI Graduate' },
  { value: '7+ Years', label: 'Product Design, UI Systems & Prototyping' },
  { value: '4 Locations', label: 'Multi-Site Healthcare Web & Ops Interfaces' },
  { value: 'End-to-End', label: 'UX Research, Figma Systems & React UI' },
]

/** Cards that show a looping video; the others show a live preview. */
const CARD_VIDEO: Partial<Record<Slug, { src: string; poster: string; bg: string; label: string }>> = {
  'pharmacy-automation': {
    src: rxVideo,
    poster: rxVideoPoster,
    bg: 'bg-[#17181D]',
    label: 'Animation of the delivery process: receipts are saved, the workflow runs, code reads the details, slips go on the bags, and the courier leaves',
  },
  'enlighten-me': {
    src: enVideo,
    poster: enVideoPoster,
    bg: 'bg-[#120A24]',
    label: 'EnlightenME brand video showing the homepage, AI buddy customization, and chat',
  },
}

/** Icon shown above each metric on the work cards, keyed by the metric value. */
type MetricIcon = (props: { size?: number }) => ReactNode
const nudge = (Icon: LucideIcon): MetricIcon => ({ size }) => <NudgeIcon Icon={Icon} size={size} />
const METRIC_ICON: Record<string, MetricIcon> = {
  '4 → 1': MergeCirclesIcon,
  Once: nudge(PenLine),
  '107': nudge(ListChecks),
  '1.5–3 hrs': CycleIcon,
  '5 min': nudge(Timer),
  '2 → 1': TwoToOneIcon,
  '1 Tap': nudge(LifeBuoy),
  Clearer: TwoRoundsIcon,
  '4 Weeks': FlipCalendarIcon,
}

/** Desktop cards: tighter wording, same meaning, so every subtitle and stat label sits on one line. */
const DESK_SUBTITLE: Partial<Record<Slug, string>> = {
  'enlighten-me': 'AI Companion for Mental & Emotional Wellbeing',
}
const DESK_METRIC: Record<string, string> = {
  'Research to hi-fi': 'Research to hi\u2011fi',
}

/** How a project is put together, as a short chain of steps. */
function BuildFlow({ steps, className = '' }: { steps: string[]; className?: string }) {
  return (
    <p className={className}>
      <span className="sr-only">How it’s built: </span>
      {steps.map((s, i) => (
        <Fragment key={s}>
          {i > 0 && (
            <>
              <ArrowRight size={11} className="mx-1 inline-block align-[-1px] text-teal" aria-hidden />
              <span className="sr-only">, then </span>
            </>
          )}
          <span className="whitespace-nowrap">{s}</span>
        </Fragment>
      ))}
    </p>
  )
}

function WorkCard({ slug, index, total, progress }: { slug: Slug; index: number; total: number; progress: MotionValue<number> }) {
  const c = CASES[slug]
  const video = CARD_VIDEO[slug]
  const reduce = useReducedMotion()
  // as later cards slide over, earlier cards settle back slightly (depth cue)
  const target = 1 - (total - 1 - index) * 0.04
  const scale = useTransform(progress, [Math.min(index / (total - 1), 0.999), 1], [1, reduce ? 1 : target])
  return (
    <m.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.45, ease: EASE }}
      whileHover={{ y: -4 }}
      style={{ scale, transformOrigin: 'top center' }}
      className={`${CASE_ACCENT[slug] ?? ''} glow-hover group grid h-full grid-cols-1 overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_-12px_40px_-24px_rgba(17,24,39,0.25)] dark:shadow-[0_-16px_50px_-20px_rgba(0,0,0,0.8)] transition-colors duration-[250ms] ease-calm hover:border-teal lg:grid-cols-12`}
    >
      {video ? (
        <div className={`relative aspect-video overflow-hidden border-b border-line lg:col-span-7 lg:aspect-auto lg:min-h-[400px] deck-short:!min-h-0 lg:border-b-0 lg:border-r ${video.bg}`}>
          <InViewVideo
            src={video.src}
            poster={video.poster}
            className="absolute inset-0 h-full w-full object-cover"
            label={video.label}
          />
        </div>
      ) : (
        <div className="flex items-center border-b border-line bg-subtle p-4 sm:p-5 lg:col-span-7 lg:border-b-0 lg:border-r">
          <div className="w-full transition-shadow duration-[250ms] ease-calm group-hover:shadow-[0_18px_40px_-24px_rgba(47,86,214,0.4)] dark:group-hover:shadow-[0_18px_50px_-20px_rgba(122,162,255,0.35)] rounded-xl">
            <AuthcarePreview />
          </div>
        </div>
      )}
      <div className="flex flex-col p-6 deck-short:!px-6 deck-short:!py-4 sm:p-7 lg:col-span-5">
        {/* Big number on the left; name with the status pill on the right, role below. */}
        {/* Field and status sit on the top line; number, name and role share one left edge below it. */}
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-label text-muted">{c.card.domain}</span>
          <span className="shrink-0 rounded-full bg-teal-tint px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-label text-teal">
            {c.label === 'Live Production Workflow & Internal Tool' ? 'Live production' : 'Concept & prototype'}
          </span>
        </div>
        <div className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-4">
          <span className="row-span-2 font-display text-[56px] font-bold leading-[0.95] deck-short:!text-[46px] tracking-tight text-teal">{c.index}</span>
          <h3 className="pt-0.5 text-[22px] font-bold leading-[1.2] sm:text-[24px]">{c.title}</h3>
          <p className="mt-1 text-[13.5px] font-medium leading-snug text-muted">
            <span className="sr-only">Role: </span>
            {c.card.role}
          </p>
        </div>
        <p className="mt-4 text-[14.5px] deck-short:!mt-2.5 font-medium leading-snug text-ink/80">{DESK_SUBTITLE[c.slug] ?? c.subtitle}</p>
        <p className="mt-2 text-[15px] leading-relaxed deck-short:!mt-1 deck-short:!text-[14.5px] deck-short:!leading-normal">{c.teaser}</p>
        <dl className="mt-5 grid grid-cols-3 gap-2.5 deck-short:!mt-3" aria-label="Key numbers">
          {c.card.metrics.map((m) => {
            const Icon = METRIC_ICON[m.value]
            return (
              <div key={m.label} className="flex flex-col items-center rounded-xl border border-line bg-surface px-3 py-3 text-center deck-short:!py-2">
                {Icon && (
                  <span className="mb-2 flex h-9 w-9 deck-short:!mb-1 deck-short:!h-7 deck-short:!w-7 items-center justify-center overflow-hidden rounded-full bg-teal-tint text-teal" aria-hidden>
                    <Icon size={17} />
                  </span>
                )}
                <dt className="sr-only">{m.label}</dt>
                <dd className="text-[15px] font-bold leading-tight text-teal sm:text-[17px]">{m.value}</dd>
                <dd className="mt-0.5 whitespace-nowrap text-[12px] leading-snug text-muted" aria-hidden>{DESK_METRIC[m.label] ?? m.label}</dd>
              </div>
            )
          })}
        </dl>
        <BuildFlow steps={c.card.build} className="mt-4 text-[12.5px] deck-short:!mt-2.5 font-medium leading-snug text-ink/80" />
        <ul className="mt-2.5 flex flex-wrap gap-1.5 deck-short:!mt-2" aria-label="Tools">
          {c.card.stack.map((h) => (
            <li key={h} className="rounded-full border border-line bg-subtle px-2.5 py-1 text-[12.5px] deck-short:!py-0.5 font-medium text-body">
              {h}
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-5 deck-short:!pt-3">
          <Link
            to={`/work/${c.slug}`}
            className="btn-shine flex min-h-[56px] deck-short:!min-h-[46px] w-full items-center justify-between gap-3 rounded-xl bg-teal px-5 text-[15.5px] font-semibold text-on-teal shadow-[0_10px_24px_-12px_rgb(var(--c-teal)_/_0.5)] transition-[filter,box-shadow] duration-[250ms] ease-calm hover:brightness-110"
            aria-label={`Read case study: ${c.title}`}
          >
            Read Case Study
            <ArrowRight size={18} className="transition-transform duration-[250ms] ease-calm group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>
      </div>
    </m.article>
  )
}

/**
 * Selected Work holds still under the nav while the cards stack below its heading, then the footer slides up over
 * the finished stack. It is all sticky positioning in the normal page flow; the sizes live under `.deck` in index.css.
 */

/** Tabbing to a card that another card or the footer is covering scrolls back to where that card is on top. */
function revealFocused(e: FocusEvent<HTMLDivElement>) {
  if (!e.target.matches(':focus-visible')) return
  const stack = e.currentTarget
  const cards = Array.from(stack.querySelectorAll<HTMLElement>(':scope > .deck-card'))
  const i = cards.findIndex((c) => c.contains(e.target))
  if (i < 0 || getComputedStyle(cards[i]).position !== 'sticky') return
  window.scrollTo({ top: dockedAt(stack, cards, i), behavior: 'instant' as ScrollBehavior })
}

/** The page scroll (px) at which card `i` settles into its place on the stack. */
function dockedAt(stack: HTMLElement, cards: HTMLElement[], i: number) {
  const card = getComputedStyle(cards[i])
  const pitch = cards[0].offsetHeight + parseFloat(getComputedStyle(cards[1]).marginTop)
  return stack.getBoundingClientRect().top + window.scrollY + i * pitch - parseFloat(card.top)
}

/** Large screens: each card slides over the last, leaving a thin edge of it showing. */
function StackedWork() {
  const travel = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: travel, offset: ['start start', 'end start'] })
  return (
    <div className="relative" onFocus={revealFocused}>
      <div ref={travel} className="deck-travel" aria-hidden />
      {CASE_ORDER.map((s, i) => (
        <div key={s} className="deck-card" style={{ '--i': i } as CSSProperties}>
          <WorkCard slug={s} index={i} total={CASE_ORDER.length} progress={scrollYProgress} />
        </div>
      ))}
      <div className="deck-runout" aria-hidden />
    </div>
  )
}

/** Large screens get the wide sticky deck; phones get compact, screen-sized stacking cards. */
const DESKTOP_STACK = '(min-width: 1024px)'
/** Shorter name and role for the phone cards, so each fits on one line. */
const MOBILE_SHORT: Record<Slug, { title: string; role: string }> = {
  authcare: { title: 'AuthCare', role: 'Product Engineer & UX' },
  'pharmacy-automation': { title: 'Pharmacy Automation', role: 'UX & Product Engineer' },
  'enlighten-me': { title: 'EnlightenME', role: 'Lead UX/UI Designer' },
}

/** Shorter metric captions on phones so every tile fits in two lines. */
const MOBILE_METRIC: Record<string, string> = {
  'Research to hi-fi': 'Research to hi\u2011fi',
}


function MobileWorkCard({ slug }: { slug: Slug }) {
  const c = CASES[slug]
  const short = MOBILE_SHORT[slug]
  const video = CARD_VIDEO[slug]
  return (
    <article className={`${CASE_ACCENT[slug] ?? ''} flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_-10px_36px_-18px_rgba(17,24,39,0.3)] dark:shadow-[0_-14px_44px_-16px_rgba(0,0,0,0.85)]`}>
      {video ? (
        <div className={`stack-media relative min-h-[60px] flex-1 overflow-hidden border-b border-line ${video.bg}`}>
          <InViewVideo
            src={video.src}
            poster={video.poster}
            className="absolute inset-0 h-full w-full object-cover"
            label={video.label}
          />
        </div>
      ) : (
        <div className="stack-media relative min-h-[60px] flex-1 overflow-hidden border-b border-line bg-subtle p-3">
          <div className="pointer-events-none origin-top"><AuthcarePreview /></div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-subtle to-transparent" aria-hidden />
        </div>
      )}
      <div className="flex shrink-0 flex-col px-5 pb-5 pt-4 text-center">
        {/* Number on the left, sized to the height of the two lines beside it:
            name on top, then role and status as plain coloured text. */}
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3.5 text-left">
          <span className="row-span-2 font-display text-[46px] font-bold leading-[0.95] tracking-tight text-teal [@media(max-height:700px)]:text-[40px] [@media(max-width:359px)]:text-[38px]">
            {c.index}
          </span>
          <h3 className="text-[20px] font-bold leading-[1.2] [@media(max-height:700px)]:text-[18px] [@media(max-width:359px)]:text-[17px]">{short.title}</h3>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[13px] leading-[1.3] [@media(max-width:359px)]:text-[12px]">
            <span className="font-medium text-muted" aria-label={`Role: ${short.role}`}>{short.role}</span>
            <span className="h-1 w-1 shrink-0 rounded-full bg-line-strong" aria-hidden />
            <span className="shrink-0 rounded-full bg-teal-tint px-2 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-label text-teal">
              {c.label === 'Live Production Workflow & Internal Tool' ? 'Live' : 'Prototype'}
            </span>
          </p>
        </div>
        <p className="mt-3 text-left text-[13.5px] leading-snug [@media(max-height:700px)]:mt-2.5 [@media(max-width:359px)]:text-[12.5px]">{c.card.brief}</p>
        <dl className="mt-3 grid grid-cols-3 gap-2" aria-label="Key numbers">
          {c.card.metrics.map((m) => {
            const Icon = METRIC_ICON[m.value]
            return (
              <div key={m.label} className="flex flex-col items-center rounded-xl border border-line bg-surface px-2 py-2.5 text-center">
                {Icon && (
                  <span className="mb-1.5 flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-teal-tint text-teal" aria-hidden>
                    <Icon size={16} />
                  </span>
                )}
                <dt className="sr-only">{m.label}</dt>
                <dd className="text-[15px] font-bold leading-tight text-teal">{m.value}</dd>
                <dd className="mt-0.5 text-[12px] leading-snug text-muted" aria-hidden>{MOBILE_METRIC[m.label] ?? m.label}</dd>
              </div>
            )
          })}
        </dl>
        <BuildFlow steps={c.card.build} className="mt-3 text-[12px] font-medium leading-snug text-muted [@media(max-height:600px)]:hidden" />
        <Link
          to={`/work/${c.slug}`}
          className="btn-shine mt-3 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-teal px-4 text-[15px] font-semibold text-on-teal shadow-[0_8px_20px_-10px_rgb(var(--c-teal)_/_0.5)] active:opacity-90"
          aria-label={`Read case study: ${c.title}`}
        >
          Read Case Study
          <ArrowRight size={18} aria-hidden />
        </Link>
      </div>
    </article>
  )
}

/**
 * Phones: each card is a sticky block that fills the screen below the heading, so the
 * next one slides over the last as you scroll. Plain browser scrolling, no snapping.
 *
 * As the next card slides up, the one underneath shrinks and dims. Where the browser
 * supports scroll-driven CSS animations (current iOS Safari and Chrome) that runs on
 * the compositor, in lockstep with the finger; JS only measures where each shrink
 * starts and ends. Older browsers fall back to a light per-frame scroll handler.
 */
function MobileStack() {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const wraps = Array.from(el.querySelectorAll<HTMLElement>(':scope > .deck-card'))
    const cards = wraps.map((w) => w.firstElementChild as HTMLElement)

    if (CSS.supports('animation-timeline: scroll()')) {
      // Scroll positions (px) where each next card starts entering and where it docks.
      const measure = () => {
        const pinned = getComputedStyle(wraps[0]).position === 'sticky'
        cards.forEach((c, i) => {
          if (i === cards.length - 1) return
          if (!pinned) {
            delete c.dataset.shrink
            return
          }
          const docked = dockedAt(el, wraps, i + 1)
          const enters = docked - (window.innerHeight - parseFloat(getComputedStyle(wraps[i + 1]).top))
          c.style.setProperty('--stack-range', `${enters}px ${docked}px`)
          c.dataset.shrink = ''
        })
      }
      measure()
      const ro = new ResizeObserver(measure)
      ro.observe(document.body)
      window.addEventListener('resize', measure)
      return () => {
        ro.disconnect()
        window.removeEventListener('resize', measure)
      }
    }

    let raf = 0
    const update = () => {
      raf = 0
      const vh = window.innerHeight
      const { position, top } = getComputedStyle(wraps[0])
      const dock = parseFloat(top)
      cards.forEach((c, i) => {
        const next = wraps[i + 1]
        if (!next) return
        const p = position === 'sticky' ? Math.min(1, Math.max(0, (vh - next.getBoundingClientRect().top) / (vh - dock))) : 0
        c.style.transform = `translate3d(0, calc(var(--peek) * ${-p}), 0) scale(${1 - 0.1 * p})`
        ;(c.lastElementChild as HTMLElement).style.opacity = String(0.35 * p)
      })
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div ref={root} onFocus={revealFocused}>
      {CASE_ORDER.map((s, i) => (
        <div key={s} className="deck-card" style={{ zIndex: i }}>
          <div className="stack-card relative h-full">
            <MobileWorkCard slug={s} />
            <div className="stack-shade pointer-events-none absolute inset-0 rounded-2xl bg-canvas opacity-0" aria-hidden />
          </div>
        </div>
      ))}
      <div className="deck-runout" aria-hidden />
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
        <m.div
          key={t.label}
          className={`absolute ${t.pos} z-10 hidden sm:block`}
          animate={reduce ? undefined : { y: [0, -6, 0] }}
          transition={{ duration: 5, ease: 'easeInOut', repeat: Infinity, delay: t.delay }}
        >
          <span className="flex items-center gap-2 rounded-full border border-line bg-surface/95 py-1.5 pl-1.5 pr-3.5 text-[13px] font-semibold text-ink shadow-[0_12px_30px_-14px_rgba(17,24,39,0.35)] backdrop-blur-sm dark:shadow-[0_12px_30px_-12px_rgba(0,0,0,0.7)]">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-tint text-teal">
              <t.Icon size={14} aria-hidden />
            </span>
            {t.label}
          </span>
        </m.div>
      ))}
    </figure>
  )
}

/** Phones: the domain tags sit in a row under the portrait instead of over it. */
function HeroTagRow() {
  return (
    <ul className="order-first -mt-1 flex flex-wrap justify-center gap-1.5 sm:hidden">
      {HERO_TAGS.map((t) => (
        <li
          key={t.label}
          className="flex items-center gap-1 rounded-full border border-line bg-surface py-[3px] pl-[3px] pr-2.5 text-[12px] font-semibold text-ink [@media(max-width:374px)]:text-[11.5px]"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-teal-tint text-teal">
            <t.Icon size={11} aria-hidden />
          </span>
          {t.label}
        </li>
      ))}
    </ul>
  )
}

export default function Home() {
  usePageMeta(undefined, 'Healthcare Product Engineer & UX/UI Designer. Three healthcare products, including an automation in daily use at four pharmacy locations.')
  const desktopStack = useMedia(DESKTOP_STACK)
  const work = useRef<HTMLElement>(null)
  // The footer slides over the finished stack by its own height at most, so the section never runs on below it.
  useLayoutEffect(() => {
    const footer = document.getElementById('contact')
    if (!footer) return
    const measure = () => work.current?.style.setProperty('--footer-h', `${footer.offsetHeight}px`)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(footer)
    return () => ro.disconnect()
  }, [])
  return (
    <Page>
      <div className="relative">
      {/* Phones: the hero fills exactly one screen below the nav (svh = the height with the
          browser toolbars showing). On laptops it leaves room for the numbers strip below when the
          window is tall enough. Text and portrait shrink on shorter screens so the buttons are
          always in view. */}
      <section className="page relative flex min-h-[calc(100svh-68px)] flex-col justify-center gap-4 pb-6 pt-3 sm:grid sm:content-center sm:items-center sm:gap-8 sm:py-10 lg:min-h-[min(calc(100svh-200px),800px)] lg:grid-cols-12 lg:gap-10 short:!py-6">
        <div className="lg:col-span-7">
        <Reveal>
          <p className="inline-flex items-center gap-2 rounded-full border border-teal-line bg-teal-tint px-3.5 py-1.5 text-[13.5px] font-medium text-teal">
            <span className="relative flex h-2 w-2" aria-hidden>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal opacity-30 motion-reduce:hidden" />
              <span className="glow-dot relative inline-flex h-2 w-2 rounded-full bg-teal" />
            </span>
            <span className="sm:hidden">Open to full-time roles</span>
            <span className="hidden sm:inline">Open to Full-Time Healthcare Product Engineer &amp; UX/UI Designer Roles</span>
          </p>
        </Reveal>
        <Reveal delay={0.06}>
          <h1 className="mt-3.5 max-w-[900px] text-[clamp(26px,7.6vw,30px)] font-bold sm:mt-6 leading-[1.06] short:!mt-4 sm:text-[52px] lg:text-[clamp(38px,7vh,54px)] xl:text-[clamp(40px,7vh,58px)]">
            <span className="sm:hidden">I design and build calm software for healthcare.</span>
            <span className="hidden sm:inline">I design and engineer calm, error-resistant web systems for healthcare.</span>
          </h1>
        </Reveal>
        <Reveal delay={0.12}>
          <p className="mt-2.5 max-w-[62ch] text-[15.5px] leading-normal sm:hidden">
            Healthcare Product Engineer &amp; UX/UI Designer with 7+ years of experience.
          </p>
          <p className="mt-6 hidden max-w-[62ch] text-[18px] short:!mt-4 short:!text-[16.5px] sm:block">
            Healthcare Product Engineer and UX/UI Designer with an M.Sc. in UX/UI &amp; Interaction Design and 7+ years of
            experience building human-centered interfaces, design systems, and automated clinical workflows.
          </p>
        </Reveal>
        <Reveal delay={0.18} className="mt-5 grid grid-cols-2 gap-2.5 short:!mt-6 sm:mt-8 sm:flex sm:flex-wrap sm:gap-3">
          <button
            onClick={() => document.getElementById('selected-work')?.scrollIntoView({ behavior: 'smooth' })}
            className="btn-primary w-full px-3 sm:w-auto sm:px-5"
          >
            <span className="sm:hidden">View Work</span>
            <span className="hidden sm:inline">Explore Selected Work</span>
            <span className="inline-flex overflow-hidden" aria-hidden>
              <ArrowDown size={16} className="arrow-nudge" />
            </span>
          </button>
          <Link to="/about" className="btn-secondary w-full px-3 sm:w-auto sm:px-5">
            <span className="sm:hidden">About Me</span>
            <span className="hidden sm:inline">About My Background</span>
            <ArrowRight size={16} aria-hidden />
          </Link>
          <GitHubLink className="btn-secondary hidden sm:inline-flex" />
        </Reveal>
        <Reveal delay={0.22} className="mt-3 flex items-start justify-between gap-3 text-[13px] text-muted short:!mt-4 sm:mt-6 sm:text-[15px]">
          <p className="flex items-start gap-1.5">
            <MapPin size={15} className="mt-[3px] shrink-0 text-teal" aria-hidden />
            <span>
              <span className="font-medium text-ink">{SITE.location}</span>
              {SITE.workPreference && (
                <>
                  <span className="hidden sm:inline"> · </span>
                  <span className="block sm:inline">{SITE.workPreference}</span>
                </>
              )}
            </span>
          </p>
          <GitHubLink className="-my-1 inline-flex min-h-[44px] shrink-0 items-center gap-1 font-semibold text-teal sm:hidden" />
        </Reveal>
        </div>

        <Reveal delay={0.12} className="order-first mx-auto w-[clamp(132px,calc(100svh-492px),230px)] shrink-0 sm:w-[clamp(220px,calc(100svh-640px),400px)] lg:order-none lg:col-span-5 lg:w-full lg:max-w-[calc(100svh-190px)]">
          <HeroPortrait />
        </Reveal>
        <HeroTagRow />
      </section>
      </div>

      <div className="case-glass">
        <ProofStrip items={KPIS} glass />
      </div>

      <section ref={work} id="selected-work" className="deck page">
        <div className="relative isolate">
          {/* the glows and the glass stay on screen with the heading while the cards scroll over them */}
          <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
            <div className="deck-backdrop">
              {/* bottom layer: soft colour glows */}
              <div className="absolute -inset-x-3 inset-y-0 overflow-hidden sm:-inset-x-8 lg:-inset-x-16">
                <span className="work-glow work-glow-a" />
                <span className="work-glow work-glow-b" />
                <span className="work-glow work-glow-c" />
              </div>
              {/* middle layer: frosted glass panel */}
              <div className="work-glass absolute -inset-x-3 inset-y-0 rounded-[28px] sm:-inset-x-8 sm:rounded-[36px]" />
            </div>
          </div>
          {/* top layer: heading and cards */}
          <Reveal className="deck-head">
            <p className="label text-teal">
              Selected Work<span className="deck-note"> · Sample patient data</span>
            </p>
            <h2>
              Three healthcare products<span className="deck-title-rest">, designed end to end</span>
            </h2>
            <p className="deck-intro">
              Two product concepts and one automation in daily use at four pharmacy locations. All patient details shown are made up.
            </p>
          </Reveal>
          {desktopStack ? <StackedWork /> : <MobileStack />}
        </div>
      </section>
    </Page>
  )
}
