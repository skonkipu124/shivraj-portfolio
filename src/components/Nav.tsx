import { AnimatePresence, m } from 'framer-motion'
import { ArrowDown, Check, Copy, Menu, Moon, Pause, Play, Sun, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { SITE } from '../config'
import { pageAccent } from '../data/cases'
import { jumpTo } from '../lib/jump'
import { EASE } from '../lib/motion'
import { useCopy } from '../lib/useCopy'
import { togglePause, usePaused } from '../lib/pause'
import { useTheme } from '../lib/theme'
import { useEscape } from '../lib/useEscape'
import { useMedia } from '../lib/useMedia'
import { useResume } from './ResumeModal'
import HeaderCanopy from './HeaderCanopy'
import SlidingMark from './SlidingMark'

const linkBase =
  'relative inline-flex min-h-[44px] items-center px-3 text-[15px] font-medium transition-colors duration-200 ease-calm'

/** Home always plays the page panel and opens at the top, even from further down the home page (see PageTransition). */
const HOME_STATE = { panel: true }

function ActiveBar() {
  return <SlidingMark id="nav" className="glow-line absolute inset-x-3 -bottom-[1px] h-[2px] rounded-full bg-teal" />
}

function ThemeToggle() {
  const { theme, toggle, prepare } = useTheme()
  const dark = theme === 'dark'
  return (
    <button
      onClick={toggle}
      onPointerEnter={prepare}
      onFocus={prepare}
      aria-label={dark ? 'Switch to day shift (light theme)' : 'Switch to night shift (dark theme)'}
      title={dark ? 'Day shift' : 'Night shift'}
      className="relative inline-flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-line bg-surface text-ink transition-colors duration-200 hover:border-teal hover:text-teal"
    >
      <AnimatePresence mode="wait" initial={false}>
        <m.span
          key={theme}
          initial={{ opacity: 0, rotate: -60, scale: 0.7 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 60, scale: 0.7 }}
          transition={{ duration: 0.35, ease: EASE }}
          className="inline-flex"
        >
          {dark ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
        </m.span>
      </AnimatePresence>
    </button>
  )
}

/** Nothing moves by itself for people whose device asks for less motion, so they get no pause button. */
const MOVES = '(prefers-reduced-motion: no-preference)'

/** Pauses everything that moves by itself (lib/pause.ts). The narrowest phones get it as a line in the menu instead. */
function PauseToggle({ className = '' }: { className?: string }) {
  const paused = usePaused()
  if (!useMedia(MOVES)) return null
  const Icon = paused ? Play : Pause
  return (
    <button
      type="button"
      onClick={togglePause}
      aria-label={paused ? 'Play background motion' : 'Pause background motion'}
      title={paused ? 'Play motion' : 'Pause motion'}
      className={`inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors duration-200 hover:border-teal hover:text-teal ${className}`}
    >
      <Icon size={16} aria-hidden />
    </button>
  )
}

function PauseMenuItem() {
  const paused = usePaused()
  if (!useMedia(MOVES)) return null
  return (
    <button type="button" onClick={togglePause} className={`${linkBase} !px-0 text-ink min-[360px]:hidden`}>
      {paused ? 'Play motion' : 'Pause motion'}
    </button>
  )
}

function ContactPopover({ onClose }: { onClose: () => void }) {
  const { copied, copy } = useCopy()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const onDoc = (e: MouseEvent) => !ref.current?.parentElement?.contains(e.target as Node) && onClose()
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      const box = ref.current
      if (box?.contains(document.activeElement)) box.parentElement?.querySelector('button')?.focus()
      onClose()
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [onClose])
  return (
    <m.div
      ref={ref}
      role="dialog"
      aria-label="Contact"
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.3, ease: EASE }}
      className="card absolute right-0 top-[calc(100%+10px)] w-[300px] p-4 shadow-[0_16px_40px_-20px_rgba(17,24,39,0.25)]"
    >
      <p className="label">Email</p>
      <p className="mt-1 break-all font-medium text-ink">{SITE.email}</p>
      <div className="mt-3 flex gap-2">
        <button onClick={() => copy(SITE.email)} className="btn-primary flex-1 !px-3 text-sm">
          {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
          {copied ? 'Copied ✓' : 'Copy email'}
        </button>
        <button
          onClick={() => {
            jumpTo('contact')
            onClose()
          }}
          className="btn-secondary !px-3 text-sm"
        >
          Contact <ArrowDown size={14} aria-hidden />
        </button>
      </div>
      <p className="mt-3 text-xs text-muted" role="status">
        {copied ? 'Copied to clipboard ✓' : 'For full-time W-2 roles.'}
      </p>
      <p className="mt-1 text-xs text-muted">{[SITE.location, SITE.workPreference].filter(Boolean).join(' · ')}</p>
    </m.div>
  )
}

export default function Nav() {
  const { pathname } = useLocation()
  const { openResume } = useResume()
  const [contactOpen, setContactOpen] = useState(false)
  // The menu remembers which page it was opened on, so it closes by itself when the page changes.
  const [menuPath, setMenuPath] = useState<string | null>(null)
  const menuOpen = menuPath === pathname
  const setMenuOpen = (open: boolean | ((v: boolean) => boolean)) =>
    setMenuPath(() => ((typeof open === 'function' ? open(menuOpen) : open) ? pathname : null))

  const menuButton = useRef<HTMLButtonElement>(null)
  useEscape(
    menuOpen,
    useCallback(() => {
      setMenuPath(null)
      menuButton.current?.focus()
    }, []),
  )

  return (
    <header id="site-header" className={`sticky top-0 z-50 h-[68px] border-b border-line text-body ${pageAccent(pathname)}`}>
      <nav className="header-row flex h-full items-center justify-between" aria-label="Primary">
        <Link
          to="/"
          id="site-logo"
          className="inline-flex min-h-[44px] items-center font-display text-[17px] font-bold tracking-tightest text-ink"
        >
          Shivraj Konkipudi
        </Link>

        <HeaderCanopy />

        <div className="hidden items-center gap-1 md:flex">
          <NavLink to="/" end state={HOME_STATE} className={({ isActive }) => `${linkBase} ${isActive ? 'text-ink' : 'text-body hover:text-ink'}`}>
            {({ isActive }) => (
              <>
                Home
                {isActive && <ActiveBar />}
              </>
            )}
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => `${linkBase} ${isActive ? 'text-ink' : 'text-body hover:text-ink'}`}>
            {({ isActive }) => (
              <>
                About
                {isActive && <ActiveBar />}
              </>
            )}
          </NavLink>
          <button onClick={openResume} className={`${linkBase} text-body hover:text-ink`}>
            Resume <span aria-hidden className="ml-1">↗</span>
          </button>
          <div className="ml-1 flex gap-1.5">
            <PauseToggle />
            <ThemeToggle />
          </div>
          <div className="relative ml-2">
            <button
              onClick={() => setContactOpen((v) => !v)}
              aria-expanded={contactOpen}
              className="btn-primary !text-[14.5px]"
            >
              Get in Touch
            </button>
            <AnimatePresence>{contactOpen && <ContactPopover onClose={() => setContactOpen(false)} />}</AnimatePresence>
          </div>
        </div>

        <div className="flex items-center gap-2 md:hidden">
        <PauseToggle className="max-[359px]:hidden" />
        <ThemeToggle />
        <button
          ref={menuButton}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink md:hidden"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <m.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="border-b border-line bg-canvas md:hidden"
          >
            <div className="header-row flex flex-col items-end py-2 text-right">
              <Link to="/" state={HOME_STATE} onClick={() => setMenuOpen(false)} className={`${linkBase} !px-0 text-ink`}>Home</Link>
              <Link to="/about" className={`${linkBase} !px-0 text-ink`}>About</Link>
              <button onClick={openResume} className={`${linkBase} !px-0 text-ink`}>Resume ↗</button>
              <PauseMenuItem />
              <button
                onClick={() => {
                  setMenuOpen(false)
                  jumpTo('contact')
                }}
                className="btn-primary my-2 w-full"
              >
                Get in Touch
              </button>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  )
}
