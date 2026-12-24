import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown, Check, Copy, Menu, Moon, Sun, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { SITE } from '../config'
import { EASE } from '../lib/motion'
import { useCopy } from '../lib/useCopy'
import { useTheme } from '../lib/theme'
import { useResume } from './ResumeModal'

const linkBase =
  'relative inline-flex min-h-[44px] items-center px-3 text-[15px] font-medium transition-colors duration-200 ease-calm'

export function useGoToWork() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  return () => {
    if (pathname === '/') document.getElementById('selected-work')?.scrollIntoView({ behavior: 'smooth' })
    else navigate('/', { state: { scrollTo: 'selected-work' } })
  }
}

function ActiveBar() {
  return (
    <motion.span
      layoutId="nav-active"
      className="glow-line absolute inset-x-3 -bottom-[1px] h-[2px] rounded-full bg-teal"
      transition={{ duration: 0.35, ease: EASE }}
    />
  )
}

function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const dark = theme === 'dark'
  return (
    <button
      onClick={toggle}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={dark ? 'Light theme' : 'Dark theme'}
      className="relative inline-flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-line bg-surface text-ink transition-colors duration-200 hover:border-teal hover:text-teal"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ opacity: 0, rotate: -60, scale: 0.7 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 60, scale: 0.7 }}
          transition={{ duration: 0.35, ease: EASE }}
          className="inline-flex"
        >
          {dark ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}

function ContactPopover({ onClose }: { onClose: () => void }) {
  const { copied, copy } = useCopy()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const onDoc = (e: MouseEvent) => !ref.current?.parentElement?.contains(e.target as Node) && onClose()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [onClose])
  return (
    <motion.div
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
            document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })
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
    </motion.div>
  )
}

export default function Nav() {
  const { pathname } = useLocation()
  const goToWork = useGoToWork()
  const { openResume } = useResume()
  const [contactOpen, setContactOpen] = useState(false)
  // The menu remembers which page it was opened on, so it closes by itself when the page changes.
  const [menuPath, setMenuPath] = useState<string | null>(null)
  const menuOpen = menuPath === pathname
  const setMenuOpen = (open: boolean | ((v: boolean) => boolean)) =>
    setMenuPath(() => ((typeof open === 'function' ? open(menuOpen) : open) ? pathname : null))

  const workActive = pathname === '/' || pathname.startsWith('/work')

  return (
    <header className="sticky top-0 z-50 h-[68px] border-b border-line bg-canvas/90 backdrop-blur-md">
      <nav className="page flex h-full items-center justify-between" aria-label="Primary">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center font-display text-[17px] font-bold tracking-tightest text-ink"
        >
          Shivraj Konkipudi
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          <button
            onClick={goToWork}
            className={`${linkBase} ${workActive ? 'text-ink' : 'text-body hover:text-ink'}`}
            aria-current={workActive ? 'page' : undefined}
          >
            Work
            {workActive && <ActiveBar />}
          </button>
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
          <div className="ml-1">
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
        <ThemeToggle />
        <button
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
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="border-b border-line bg-canvas md:hidden"
          >
            <div className="page flex flex-col items-end py-2 text-right">
              <button onClick={goToWork} className={`${linkBase} !px-0 text-ink`}>Work</button>
              <Link to="/about" className={`${linkBase} !px-0 text-ink`}>About</Link>
              <button onClick={openResume} className={`${linkBase} !px-0 text-ink`}>Resume ↗</button>
              <button
                onClick={() => {
                  setMenuOpen(false)
                  document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })
                }}
                className="btn-primary my-2 w-full"
              >
                Get in Touch
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
