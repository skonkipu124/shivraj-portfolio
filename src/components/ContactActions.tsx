import { AnimatePresence, m } from 'framer-motion'
import { Check, FileDown, Mail } from 'lucide-react'
import { useCallback, useState, type ReactNode } from 'react'
import { SITE } from '../config'
import { EASE } from '../lib/motion'
import { useCopy } from '../lib/useCopy'
import { useEscape } from '../lib/useEscape'
import { GitHubIcon, LinkedInIcon } from './icons/BrandIcons'
import { useResume } from './ResumeModal'

const ICON_BUTTON = 'btn-secondary w-[44px] shrink-0 !px-0 dark:bg-ink/5'

/**
 * Starts an email to the address in the visitor's own mail app (or Gmail, if that is what their browser opens), and
 * copies the address too, for computers with no mail app set up. With `address` the button spells the address out.
 */
function EmailLink({ address = false }: { address?: boolean }) {
  const { copied, copy } = useCopy()
  return (
    <span className={`relative inline-flex ${address ? 'basis-full justify-center sm:basis-auto' : ''}`}>
      <Named name="Email me" hidden={copied || address}>
        <a
          href={`mailto:${SITE.email}`}
          onClick={() => copy(SITE.email)}
          className={address ? 'btn-primary shrink-0' : 'btn-primary w-[44px] shrink-0 !px-0'}
          aria-label={`Email ${SITE.email}`}
        >
          {copied ? <Check size={20} aria-hidden /> : <Mail size={20} aria-hidden />}
          {address && SITE.email}
        </a>
      </Named>
      {/* starts at the button's edge on wide screens, where the row begins at the page margin */}
      <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 lg:left-0 lg:translate-x-0">
        <AnimatePresence>
          {copied && (
            <m.span
              role="status"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 2 }}
              transition={{ duration: 0.25, ease: EASE }}
              className="block whitespace-nowrap rounded-full bg-ink px-3 py-1 text-xs font-medium text-canvas"
            >
              Email address copied
            </m.span>
          )}
        </AnimatePresence>
      </span>
    </span>
  )
}

/**
 * Names an icon button on hover and keyboard focus. The button carries the same name for screen readers. The name stays
 * while the pointer is on it (the gap below it counts too), and Escape hides it (WCAG 1.4.13).
 */
function Named({ name, hidden = false, children }: { name: string; hidden?: boolean; children: ReactNode }) {
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const open = (hovered || focused) && !hidden
  useEscape(
    open,
    useCallback(() => {
      setHovered(false)
      setFocused(false)
    }, []),
  )
  return (
    <span
      className="relative inline-flex"
      onPointerEnter={(e) => e.pointerType !== 'touch' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={(e) => setFocused(e.target.matches(':focus-visible'))}
      onBlur={() => setFocused(false)}
    >
      {children}
      <span
        aria-hidden
        className={`absolute bottom-full left-1/2 z-10 -translate-x-1/2 pb-3 transition-opacity duration-200 ease-calm ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      >
        <span className="block whitespace-nowrap rounded-full bg-ink px-3 py-1 text-xs font-medium text-canvas">{name}</span>
      </span>
    </span>
  )
}

/**
 * Every way to get in touch on one line, as icons: email, LinkedIn, GitHub and the resume.
 * With `address`, in the footer, the email button spells out the address; on phones it takes a line of its own.
 */
export function ContactRow({ className = '', address = false }: { className?: string; address?: boolean }) {
  const { openResume } = useResume()
  return (
    <div data-quiet="box" className={`flex items-center gap-3 ${address ? 'flex-wrap gap-y-2.5' : ''} ${className}`}>
      <EmailLink address={address} />
      {SITE.linkedinUrl && (
        <Named name="LinkedIn">
          <a href={SITE.linkedinUrl} target="_blank" rel="noreferrer" className={ICON_BUTTON} aria-label="LinkedIn (opens in a new tab)">
            <LinkedInIcon size={18} />
          </a>
        </Named>
      )}
      {SITE.githubUrl && (
        <Named name="GitHub">
          <a href={SITE.githubUrl} target="_blank" rel="noreferrer" className={ICON_BUTTON} aria-label="GitHub (opens in a new tab)">
            <GitHubIcon size={20} />
          </a>
        </Named>
      )}
      <Named name={SITE.resumeUrl ? 'Download resume' : 'View resume'}>
        {SITE.resumeUrl ? (
          <a href={SITE.resumeUrl} download className={ICON_BUTTON} aria-label="Download resume">
            <FileDown size={20} aria-hidden />
          </a>
        ) : (
          <button onClick={openResume} aria-haspopup="dialog" className={ICON_BUTTON} aria-label="View resume">
            <FileDown size={20} aria-hidden />
          </button>
        )}
      </Named>
    </div>
  )
}
