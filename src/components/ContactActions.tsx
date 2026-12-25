import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDownToLine, ArrowUpRight, Check, Copy } from 'lucide-react'
import { SITE } from '../config'
import { EASE } from '../lib/motion'
import { useCopy } from '../lib/useCopy'
import { useResume } from './ResumeModal'

export function CopyEmailButton({ variant = 'solid', label }: { variant?: 'solid' | 'outline'; label?: string }) {
  const { copied, copy } = useCopy()
  return (
    <span className="relative inline-flex">
      <button
        onClick={() => copy(SITE.email)}
        className={variant === 'solid' ? 'btn-primary' : 'btn-secondary'}
        aria-label={`Copy email address ${SITE.email}`}
      >
        {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
        <span>{label ?? SITE.email}</span>
      </button>
      <AnimatePresence>
        {copied && (
          <motion.span
            role="status"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 2 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-3 py-1 text-xs font-medium text-canvas"
          >
            Copied to clipboard ✓
          </motion.span>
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
