import { AnimatePresence, m } from 'framer-motion'
import { Download, Printer, X } from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { SITE } from '../config'
import { RESUME } from '../data/profile'
import { EASE } from '../lib/motion'

const ResumeCtx = createContext<{ openResume: () => void }>({ openResume: () => {} })
export const useResume = () => useContext(ResumeCtx)

export function ResumeProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const openResume = useCallback(() => setOpen(true), [])
  return (
    <ResumeCtx.Provider value={{ openResume }}>
      {children}
      <AnimatePresence>{open && <ResumeDialog onClose={() => setOpen(false)} />}</AnimatePresence>
    </ResumeCtx.Provider>
  )
}

function ResumeDialog({ onClose }: { onClose: () => void }) {
  const overlay = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const [printNote, setPrintNote] = useState(false)

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    // everything behind the resume is out of reach, for the Tab key and for screen readers
    const behind = Array.from(overlay.current?.parentElement?.children ?? []).filter((el) => el !== overlay.current && !el.hasAttribute('inert'))
    behind.forEach((el) => el.setAttribute('inert', ''))
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      behind.forEach((el) => el.removeAttribute('inert'))
      prev?.focus()
    }
  }, [onClose])

  const print = () => {
    try {
      window.print()
    } catch {
      setPrintNote(true)
    }
  }

  return (
    <m.div
      ref={overlay}
      className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-ink/30 dark:bg-black/70 px-3 py-6 sm:py-12"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: EASE }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <m.article
        id="resume-print"
        role="dialog"
        aria-modal="true"
        aria-labelledby="resume-title"
        className="card relative w-full max-w-[760px] p-6 shadow-[0_24px_60px_-24px_rgba(17,24,39,0.25)] sm:p-10"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 8 }}
        transition={{ duration: 0.4, ease: EASE }}
      >
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <span className="label">Resume · Printable view</span>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={print} className="btn-secondary !px-4 text-sm">
              <Printer size={16} aria-hidden /> Print
            </button>
            {SITE.resumeUrl ? (
              <a href={SITE.resumeUrl} download className="btn-primary !px-4 text-sm">
                <Download size={16} aria-hidden /> Download PDF
              </a>
            ) : null}
            <button
              ref={closeRef}
              onClick={onClose}
              aria-label="Close resume"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-body hover:border-teal hover:text-teal"
            >
              <X size={18} aria-hidden />
            </button>
          </div>
        </div>
        {printNote && (
          <p className="no-print mb-4 rounded-lg bg-subtle px-3 py-2 text-sm">
            Printing is disabled in this preview window. Use your browser's print command on the deployed site.
          </p>
        )}

        <header>
          <h2 id="resume-title" className="text-[28px] font-bold leading-tight">Shivraj Konkipudi</h2>
          <p className="mt-1 font-medium text-ink">{RESUME.headline}</p>
          <p className="mt-2 text-sm text-muted">
            {RESUME.location}
            <br />
            {SITE.email} · shivraj.design · linkedin.com/in/shivraj-konkipudi
          </p>
        </header>

        <section className="mt-7">
          <h3 className="label mb-2">Summary</h3>
          <p className="text-[15px]">{RESUME.summary}</p>
        </section>

        <section className="mt-7">
          <h3 className="label mb-2">Skills</h3>
          <ul className="space-y-1 text-[15px]">
            {RESUME.skills.map((s) => (
              <li key={s.title}>
                <span className="font-semibold text-ink">{s.title}:</span> {s.items}
              </li>
            ))}
          </ul>
        </section>

        <Entries heading="Experience" entries={RESUME.experience} onNavigate={onClose} />
        <Entries heading="Projects" entries={RESUME.projects} onNavigate={onClose} />

        <section className="mt-7">
          <h3 className="label mb-3">Education</h3>
          <ul className="space-y-3">
            {RESUME.education.map((e) => (
              <li key={e.degree}>
                <p className="font-semibold text-ink">{e.degree}</p>
                <p className="text-sm text-muted">{e.school}</p>
              </li>
            ))}
          </ul>
        </section>
      </m.article>
    </m.div>
  )
}

function Entries({ heading, entries, onNavigate }: { heading: string; entries: typeof RESUME.experience; onNavigate: () => void }) {
  return (
    <section className="mt-7">
      <h3 className="label mb-3">{heading}</h3>
      <ul className="space-y-4">
        {entries.map((x) => (
          <li key={x.title}>
            <p className="font-semibold text-ink">{x.title}</p>
            <p className="text-sm text-muted">{x.meta}</p>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-[15px]">
              {x.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
            {x.caseStudy && (
              <Link to={x.caseStudy.to} onClick={onNavigate} className="no-print mt-1 inline-block py-1 pl-5 text-sm font-medium text-teal underline underline-offset-4">
                {x.caseStudy.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
