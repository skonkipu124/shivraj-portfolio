import { Reveal } from '../lib/motion'
import { CopyEmailButton, LinkedInLink, ResumeDownload } from './ContactActions'

export default function Footer() {
  return (
    <footer id="contact" className="relative mt-24 border-t border-line bg-surface">
      <div
        className="pointer-events-none absolute inset-x-0 -top-px hidden h-px dark:block"
        style={{ background: 'linear-gradient(90deg, transparent, rgb(var(--c-teal) / 0.7), transparent)' }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 hidden h-[260px] dark:block"
        style={{ background: 'radial-gradient(600px 200px at 30% 0%, rgba(40,70,190,0.22), transparent 70%)' }}
        aria-hidden
      />
      <div className="page relative py-16 sm:py-20">
        <Reveal className="max-w-[720px]">
          <h2 className="text-[30px] font-bold leading-[1.15] sm:text-[38px]">
            Hiring for a Healthcare Product Engineer or UX/UI Designer?
          </h2>
          <p className="mt-4 max-w-read text-[17px]">
            Authorized to work in the U.S. under F-1 STEM OPT (E-Verify eligible). Let's build high-trust clinical software.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <CopyEmailButton />
            <LinkedInLink />
            <ResumeDownload />
          </div>
        </Reveal>
        <div className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-sm text-muted">
          <p>© 2026 Shivraj Konkipudi · Designed &amp; Engineered with Care</p>
          <p className="font-mono text-[12px] uppercase tracking-label">React · TypeScript · Tailwind CSS · AI Workflow</p>
        </div>
      </div>
    </footer>
  )
}
