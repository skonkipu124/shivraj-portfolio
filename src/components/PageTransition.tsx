import { startTransition, Suspense, useEffect, useRef, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigationType, type Location } from 'react-router-dom'
import { CASES, pageAccent, type Slug } from '../data/cases'
import { afterCover, cover } from '../lib/cover'
import { finishOpening } from '../lib/opening'
import { pageReady } from '../lib/ready'
import { SIGNATURE_MS } from '../lib/signature'
import { wait } from '../lib/wait'
import Home from '../pages/Home'
import { LAZY_PAGES, preloadAllPages, preloadPage } from '../routes'
import PageAnnouncer from './PageAnnouncer'
import Signature from './Signature'

/**
 * The panel slides in, its title draws and the signature is written and held for a moment (COVER), then it leaves
 * (LIFT): about 2.8 seconds in all, or longer when the page needs it. In ms; keep in step with .curtain in index.css.
 * With reduced motion the panel only fades in and out, with the signature already written.
 */
const SLIDE_IN = 500
const SIGN_DELAY = 300
const SIGN_HOLD = 350
const COVER = SIGN_DELAY + SIGNATURE_MS + SIGN_HOLD
const LIFT = 600
/** How long the first screen of a page takes to fade in (Page and Reveal). It does so behind the panel. */
const FADE_IN = 700
const COVER_REDUCED = 320
const LIFT_REDUCED = 200
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

type Curtain = { to: Location; phase: 'cover' | 'lift' }

/** What the panel says while the next page gets ready. */
function describe({ pathname, hash, state }: Location) {
  const c = CASES[pathname.split('/')[2] as Slug]
  if (c) return { label: `Case study ${c.index}`, title: c.title }
  const toWork = state?.scrollTo === 'selected-work' || hash === '#selected-work'
  const title = pathname.startsWith('/about') ? 'About' : toWork ? 'Work' : 'Home'
  return { label: 'Shivraj Konkipudi', title }
}

function CurtainPanel({ to, phase }: Curtain) {
  const { label, title } = describe(to)
  return (
    <div className={`curtain curtain-${phase} ${pageAccent(to.pathname)}`} aria-hidden>
      <div className="curtain-text page">
        <div>
          <p className="label text-teal">{label}</p>
          <p className="curtain-title mt-2 font-display text-[30px] font-bold leading-tight tracking-tightest text-ink sm:text-[44px]">{title}</p>
          <span className="load-line mt-5" />
        </div>
        <Signature key={to.key} delay={SIGN_DELAY} still={reducedMotion()} className="curtain-signature" />
      </div>
    </div>
  )
}

/** Runs once the first page is on screen: lifts the opening screen, then fetches the other pages quietly. */
function FirstPageReady() {
  useEffect(() => {
    finishOpening()
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    if (saveData) return
    let timer = 0
    const cancel = afterCover(() => {
      timer = window.setTimeout(preloadAllPages, 1000)
    })
    return () => {
      cancel()
      window.clearTimeout(timer)
    }
  }, [])
  return null
}

/**
 * Shows the current page. Following a link slides a panel over the old page and swaps in the new one behind it. The
 * panel stays until the new page is really there (lib/ready.ts), so nothing is seen half loaded. A link with `panel` in
 * its state does this even when its page is already open. Back and forward swap at once.
 */
export default function PageTransition() {
  const location = useLocation()
  const type = useNavigationType()
  const [shown, setShown] = useState(location)
  const [target, setTarget] = useState(location)
  const [curtain, setCurtain] = useState<Curtain | null>(null)
  const covers =
    (type === 'PUSH' && location.pathname !== shown.pathname) || (type !== 'POP' && location.state?.panel === true)

  if (location !== target) {
    setTarget(location)
    // going back while the panel is up leaves no page for it to wait for
    setCurtain(covers ? { to: location, phase: 'cover' } : null)
  }

  const covering = curtain?.phase === 'cover'
  const coveringTo = covering ? curtain.to : null
  /** When the panel came up for the page it is covering. */
  const since = useRef(0)
  useEffect(() => {
    if (!coveringTo) return
    since.current = performance.now()
    return cover()
  }, [coveringTo])

  useEffect(() => {
    if (location === shown) return
    const swap = () => startTransition(() => setShown(location))
    if (!coveringTo) {
      swap()
      return
    }
    let current = true
    Promise.all([wait(reducedMotion() ? COVER_REDUCED : SLIDE_IN), preloadPage(location.pathname)]).then(
      () => current && swap(),
      // the file is gone, most likely because the site was updated since this tab was opened
      () => current && window.location.assign(location.pathname),
    )
    return () => {
      current = false
    }
  }, [location, shown, coveringTo])

  // The new page is in place behind the panel: lift the panel once everything on it is loaded and has faded in.
  const swapped = covering && location === shown
  useEffect(() => {
    if (!swapped) return
    let current = true
    const left = (reducedMotion() ? COVER_REDUCED : COVER) - (performance.now() - since.current)
    Promise.all([wait(left), wait(FADE_IN), pageReady(since.current)]).then(
      () => current && setCurtain((c) => c && { ...c, phase: 'lift' }),
    )
    return () => {
      current = false
    }
  }, [swapped, shown])

  // While the panel covers the page, nothing under it can be reached with the keyboard or a screen reader.
  useEffect(() => {
    if (!covering) return
    const hidden = [document.getElementById('main'), document.getElementById('contact')]
    hidden.forEach((el) => el?.setAttribute('inert', ''))
    return () => hidden.forEach((el) => el?.removeAttribute('inert'))
  }, [covering, shown])

  const lifting = curtain?.phase === 'lift'
  useEffect(() => {
    if (!lifting) return
    const timer = window.setTimeout(() => setCurtain(null), reducedMotion() ? LIFT_REDUCED : LIFT)
    return () => window.clearTimeout(timer)
  }, [lifting])

  // Start fetching a page as soon as someone points at, touches or tabs to its link.
  useEffect(() => {
    const onIntent = (e: Event) => {
      const link = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="/"]')
      if (link) preloadPage(link.pathname).catch(() => {})
    }
    const events = ['pointerover', 'touchstart', 'focusin'] as const
    events.forEach((name) => document.addEventListener(name, onIntent, { passive: true }))
    return () => events.forEach((name) => document.removeEventListener(name, onIntent))
  }, [])

  return (
    <>
      <Suspense fallback={<div className="min-h-screen" />}>
        <Routes key={shown.pathname} location={shown}>
          <Route path="/" element={<Home />} />
          {LAZY_PAGES.map(({ path, Page }) => (
            <Route key={path} path={path} element={<Page />} />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <FirstPageReady />
      </Suspense>
      {curtain && <CurtainPanel {...curtain} />}
      <PageAnnouncer path={shown.pathname} hidden={covering} />
    </>
  )
}
