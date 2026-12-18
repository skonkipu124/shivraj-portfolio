import { Reveal } from '../lib/motion'
import BirthStar from './BirthStar'
import { CopyEmailButton, LinkedInLink, ResumeDownload } from './ContactActions'

export default function Footer() {
  return (
    <footer id="contact" className="relative mt-24 border-t border-line bg-surface">
      {/* top hairline + soft glow that drift slowly left to right (dark mode only) */}
      <div className="pointer-events-none absolute inset-x-0 -top-px hidden h-[320px] overflow-hidden dark:block" aria-hidden>
        <div className="absolute inset-x-0 top-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgb(var(--c-teal) / 0.25), transparent)' }} />
        <div className="footer-sweep absolute left-0 top-0 h-[300px] w-[1280px]">
          <div className="absolute inset-x-0 top-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgb(var(--c-teal) / 0.8), transparent)' }} />
          <div className="absolute inset-0" style={{ background: 'radial-gradient(640px 280px at 50% 0%, var(--footer-glow, rgba(40,70,190,0.3)), transparent 100%)' }} />
        </div>
      </div>
      {/* Hasta constellation and the hand it traces, as a quiet background (dark mode only) */}
      <div className="pointer-events-none absolute inset-0 hidden overflow-hidden dark:block" aria-hidden>
        <BirthStar className="absolute left-1/2 top-6 h-[78%] -translate-x-1/2 opacity-30 sm:opacity-50 lg:left-auto lg:right-[8%] lg:top-8 lg:h-[72%] lg:translate-x-0 lg:opacity-100" />
      </div>
      <div className="page relative py-16 sm:py-20">
        <Reveal className="mx-auto max-w-[720px] text-center lg:mx-0 lg:text-left">
          <h2 className="text-[30px] font-bold leading-[1.15] sm:text-[38px]">
            Hiring for a Healthcare Product Engineer or UX/UI Designer?
          </h2>
          <p className="mx-auto mt-4 max-w-read text-[17px] lg:mx-0">
            Authorized to work in the U.S. under F-1 STEM OPT (E-Verify eligible). Let's build high-trust clinical software.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <CopyEmailButton />
            <LinkedInLink />
            <ResumeDownload />
          </div>
        </Reveal>
        <div className="mt-16 flex flex-col items-center gap-3 border-t border-line pt-6 text-center text-sm text-muted lg:flex-row lg:flex-wrap lg:justify-between lg:text-left">
          <p>© 2026 Shivraj Konkipudi · Designed &amp; Engineered with Care</p>
          <p className="font-mono text-[12px] uppercase tracking-label">React · TypeScript · Tailwind CSS · AI Workflow</p>
        </div>
      </div>
    </footer>
  )
}
