import { AnimatePresence, m } from 'framer-motion'
import { Download, Printer, X } from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { SITE } from '../config'
import { EXPERIENCE, STACK } from '../data/profile'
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
  const closeRef = useRef<HTMLButtonElement>(null)
  const [printNote, setPrintNote] = useState(false)

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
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
              <Printer size={16} aria-hidden /> Print / Save PDF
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
              <X size={18} />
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
          <p className="mt-1 font-medium text-ink">Healthcare Product Engineer · Product Designer · UX/UI Designer</p>
          <p className="mt-2 text-sm text-muted">
            {SITE.email} · {SITE.location} · Authorized to work in the U.S. (F-1 STEM OPT)
          </p>
        </header>

        <section className="mt-7">
          <h3 className="label mb-2">Summary</h3>
          <p className="text-[15px]">
            UX engineer and product designer for healthcare, with an M.Sc. in UX/UI &amp; Interaction Design and 7+ years of
            experience in human-centered interfaces, design systems, and motion. Takes products from research and Figma to
            working software with agentic AI workflows, including an automation in daily use at four pharmacy locations.
          </p>
        </section>

        <section className="mt-7">
          <h3 className="label mb-3">Experience</h3>
          <ul className="space-y-4">
            {EXPERIENCE.map((x) => (
              <li key={x.role}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <p className="font-semibold text-ink">{x.role}</p>
                  <p className="font-mono text-[12px] text-muted">{x.dates}</p>
                </div>
                <p className="text-sm text-muted">{x.org}</p>
                <p className="mt-1 text-[15px]">{x.note}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-7 grid gap-6 sm:grid-cols-2">
          <div>
            <h3 className="label mb-2">Education</h3>
            <p className="font-semibold text-ink">M.Sc. UX/UI &amp; Interaction Design</p>
            <p className="text-sm text-muted">Touro University · 2024</p>
          </div>
          <div>
            <h3 className="label mb-2">Certification</h3>
            <p className="font-semibold text-ink">Certified Pharmacy Technician</p>
            <p className="text-sm text-muted">Clinical &amp; payer workflow knowledge</p>
          </div>
        </section>

        <section className="mt-7">
          <h3 className="label mb-2">Skills</h3>
          <div className="grid gap-4 sm:grid-cols-3">
            {STACK.map((s) => (
              <div key={s.title}>
                <p className="text-sm font-semibold text-ink">{s.title}</p>
                <p className="mt-1 text-sm">{s.items.join(' · ')}</p>
              </div>
            ))}
          </div>
        </section>
      </m.article>
    </m.div>
  )
}
