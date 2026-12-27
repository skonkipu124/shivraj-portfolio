import { AnimatePresence, m } from 'framer-motion'
import { Check, FileDown, Mail } from 'lucide-react'
import type { ReactNode } from 'react'
import { SITE } from '../config'
import { EASE } from '../lib/motion'
import { useCopy } from '../lib/useCopy'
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
    <span className="relative inline-flex">
      <Named name="Email me" hidden={copied || address}>
        <a
          href={`mailto:${SITE.email}`}
          onClick={() => copy(SITE.email)}
          className={address ? 'btn-primary shrink-0 !px-4 text-[13.5px] sm:!px-5 sm:text-[15px]' : 'btn-primary w-[44px] shrink-0 !px-0'}
          aria-label={`Email ${SITE.email}`}
        >
          {/* narrow phones need the icon's room for the address */}
          <span className={address ? 'hidden sm:inline' : ''} aria-hidden>
            {copied ? <Check size={20} /> : <Mail size={20} />}
          </span>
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

/** Names an icon button on hover and keyboard focus. The button carries the same name for screen readers. */
function Named({ name, hidden = false, children }: { name: string; hidden?: boolean; children: ReactNode }) {
  return (
    <span className="group relative inline-flex">
      {children}
      <span
        aria-hidden
        className={`pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-3 py-1 text-xs font-medium text-canvas opacity-0 transition-opacity duration-200 ease-calm ${hidden ? '' : 'group-hover:opacity-100 group-has-[:focus-visible]:opacity-100'}`}
      >
        {name}
      </span>
    </span>
  )
}

/**
 * Every way to get in touch on one line, as icons: email, LinkedIn, GitHub and the resume.
 * The `short` row, in the footer, spells out the email address and leaves out GitHub.
 */
export function ContactRow({ className = '', short = false }: { className?: string; short?: boolean }) {
  const { openResume } = useResume()
  return (
    <div data-quiet="box" className={`flex items-center ${short ? 'gap-2 sm:gap-3' : 'gap-3'} ${className}`}>
      <EmailLink address={short} />
      {SITE.linkedinUrl && (
        <Named name="LinkedIn">
          <a href={SITE.linkedinUrl} target="_blank" rel="noreferrer" className={ICON_BUTTON} aria-label="LinkedIn">
            <LinkedInIcon size={18} />
          </a>
        </Named>
      )}
      {SITE.githubUrl && !short && (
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
