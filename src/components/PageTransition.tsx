import { startTransition, Suspense, useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigationType, type Location } from 'react-router-dom'
import { CASES, pageAccent, type Slug } from '../data/cases'
import { afterOpening, finishOpening } from '../lib/opening'
import { SIGNATURE_MS } from '../lib/signature'
import Home from '../pages/Home'
import { LAZY_PAGES, preloadAllPages, preloadPage } from '../routes'
import PageAnnouncer from './PageAnnouncer'
import Signature from './Signature'

/**
 * The panel slides in, its title draws and the signature is written and held for a moment (COVER), then it leaves
 * (LIFT): about 2.8 seconds in all. In ms; keep in step with .curtain in index.css. With reduced motion the panel only
 * fades in and out, with the signature already written.
 */
const SIGN_DELAY = 300
const SIGN_HOLD = 350
const COVER = SIGN_DELAY + SIGNATURE_MS + SIGN_HOLD
const LIFT = 600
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
    const cancel = afterOpening(() => {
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
 * Shows the current page. Following a link slides a panel over the old page, swaps in the new one once its
 * code is here, and slides away, so nothing is seen half loaded. A link with `panel` in its state does this even
 * when its page is already open. Back and forward swap at once.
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
    if (covers) setCurtain({ to: location, phase: 'cover' })
  }

  useEffect(() => {
    if (location === shown) return
    const swap = () => startTransition(() => setShown(location))
    if (!covers) {
      swap()
      return
    }
    let current = true
    const covered = new Promise((done) => window.setTimeout(done, reducedMotion() ? COVER_REDUCED : COVER))
    Promise.all([covered, preloadPage(location.pathname)]).then(
      () => current && swap(),
      // the file is gone, most likely because the site was updated since this tab was opened
      () => current && window.location.assign(location.pathname),
    )
    return () => {
      current = false
    }
  }, [location, shown, covers])

  // The new page is in place: give it a frame to paint, then lift the panel.
  const ready = curtain?.phase === 'cover' && location === shown
  useEffect(() => {
    if (!ready) return
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setCurtain((c) => c && { ...c, phase: 'lift' }))
    })
    return () => cancelAnimationFrame(frame)
  }, [ready])

  // While the panel covers the page, nothing under it can be reached with the keyboard or a screen reader.
  const covering = curtain?.phase === 'cover'
  useEffect(() => {
    if (!covering) return
    const hidden = [document.getElementById('main'), document.getElementById('contact')]
    hidden.forEach((el) => el?.setAttribute('inert', ''))
    return () => hidden.forEach((el) => el?.removeAttribute('inert'))
  }, [covering])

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
      <PageAnnouncer path={shown.pathname} />
    </>
  )
}
