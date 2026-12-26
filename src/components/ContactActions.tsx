import { AnimatePresence, m } from 'framer-motion'
import { ArrowDownToLine, ArrowUpRight, Check, Copy, FileDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { SITE } from '../config'
import { EASE } from '../lib/motion'
import { useCopy } from '../lib/useCopy'
import { GitHubIcon, LinkedInIcon } from './icons/BrandIcons'
import { useResume } from './ResumeModal'

export function CopyEmailButton({ variant = 'solid', label, shortOnPhone = false }: { variant?: 'solid' | 'outline'; label?: string; shortOnPhone?: boolean }) {
  const { copied, copy } = useCopy()
  return (
    <span className="relative inline-flex">
      <button
        onClick={() => copy(SITE.email)}
        className={variant === 'solid' ? 'btn-primary' : 'btn-secondary'}
        aria-label={`Copy email address ${SITE.email}`}
      >
        {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
        {label ? <span>{label}</span> : <EmailText short={shortOnPhone} />}
      </button>
      <AnimatePresence>
        {copied && (
          <m.span
            role="status"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 2 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-3 py-1 text-xs font-medium text-canvas"
          >
            Copied to clipboard ✓
          </m.span>
        )}
      </AnimatePresence>
    </span>
  )
}

export function LinkedInLink({ className = 'btn-secondary' }: { className?: string }) {
  if (!SITE.linkedinUrl) {
    return (
      <span
        className={`${className} cursor-not-allowed opacity-60`}
        title="LinkedIn URL not configured yet (src/config.ts → linkedinUrl)"
        aria-disabled="true"
      >
        LinkedIn <ArrowUpRight size={16} aria-hidden />
      </span>
    )
  }
  return (
    <a href={SITE.linkedinUrl} target="_blank" rel="noreferrer" className={className}>
      LinkedIn <ArrowUpRight size={16} aria-hidden />
    </a>
  )
}

/** Renders nothing until a GitHub profile is set in src/config.ts. */
export function GitHubLink({ className = 'btn-secondary' }: { className?: string }) {
  if (!SITE.githubUrl) return null
  return (
    <a href={SITE.githubUrl} target="_blank" rel="noreferrer" className={className}>
      GitHub <ArrowUpRight size={16} aria-hidden />
    </a>
  )
}

/** Downloads the PDF when configured; otherwise opens the printable resume view. */
export function ResumeDownload({ className = 'btn-secondary', label = 'Download Resume' }: { className?: string; label?: string }) {
  const { openResume } = useResume()
  if (SITE.resumeUrl) {
    return (
      <a href={SITE.resumeUrl} download className={className} aria-label="Download Resume">
        {label} <ArrowDownToLine size={16} aria-hidden />
      </a>
    )
  }
  return (
    <button onClick={openResume} className={className} aria-label="Download Resume">
      {label} <ArrowDownToLine size={16} aria-hidden />
    </button>
  )
}

/** The address; with `short`, narrow phones read "Copy email" so the button leaves room for others beside it. */
function EmailText({ short }: { short: boolean }) {
  if (!short) return <span>{SITE.email}</span>
  return (
    <>
      <span className="min-[460px]:hidden">Copy email</span>
      <span className="hidden min-[460px]:inline">{SITE.email}</span>
    </>
  )
}

const ICON_BUTTON = 'btn-secondary w-[44px] shrink-0 !px-0 dark:bg-ink/5'

/** Names an icon button on hover and keyboard focus. The button carries the same name for screen readers. */
function Named({ name, children }: { name: string; children: ReactNode }) {
  return (
    <span className="group relative inline-flex">
      {children}
      <span
        aria-hidden
        className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-3 py-1 text-xs font-medium text-canvas opacity-0 transition-opacity duration-200 ease-calm group-hover:opacity-100 group-has-[:focus-visible]:opacity-100"
      >
        {name}
      </span>
    </span>
  )
}

/** Every way to get in touch on one line: the email address, then LinkedIn, GitHub and the resume as icons. */
export function ContactRow({ className = '' }: { className?: string }) {
  const { openResume } = useResume()
  return (
    <div data-quiet="box" className={`flex items-center gap-2.5 sm:gap-3 ${className}`}>
      <CopyEmailButton shortOnPhone />
      {SITE.linkedinUrl && (
        <Named name="LinkedIn">
          <a href={SITE.linkedinUrl} target="_blank" rel="noreferrer" className={ICON_BUTTON} aria-label="LinkedIn">
            <LinkedInIcon size={18} />
          </a>
        </Named>
      )}
      {SITE.githubUrl && (
        <Named name="GitHub">
          <a href={SITE.githubUrl} target="_blank" rel="noreferrer" className={ICON_BUTTON} aria-label="GitHub">
            <GitHubIcon size={20} />
          </a>
        </Named>
      )}
      <Named name="Download resume">
        {SITE.resumeUrl ? (
          <a href={SITE.resumeUrl} download className={ICON_BUTTON} aria-label="Download resume">
            <FileDown size={20} aria-hidden />
          </a>
        ) : (
          <button onClick={openResume} className={ICON_BUTTON} aria-label="Download resume">
            <FileDown size={20} aria-hidden />
          </button>
        )}
      </Named>
    </div>
  )
}
