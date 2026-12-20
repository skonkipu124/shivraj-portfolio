import { Reveal } from '../lib/motion'
import CapricornArt from './capricorn/CapricornArt'
import HilltopScene from './HilltopScene'
import { useTheme } from '../lib/theme'
import { CopyEmailButton, LinkedInLink, ResumeDownload } from './ContactActions'

export default function Footer() {
  const { theme } = useTheme()
  const light = theme === 'light'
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
      {/* Capricorn sea-goat with its constellation, as a quiet background (dark mode only) */}
      <div className="pointer-events-none absolute inset-0 hidden overflow-hidden dark:block" aria-hidden>
        <CapricornArt className="absolute right-0 top-1/2 h-[44%] -translate-y-1/2 opacity-25 sm:h-[60%] sm:opacity-40 lg:right-[1%] lg:h-[88%] lg:opacity-80" />
      </div>
      <div className={`page relative z-10 pt-16 sm:pt-20 ${light ? 'pb-6' : 'pb-16 sm:pb-20'}`}>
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
        {!light && <BottomBar className="mt-16 border-t border-line pb-0 text-muted" />}
      </div>
      {light && (
        <>
          {/* samurai on a hilltop over a misty village; leaves and birds react to the pointer */}
          <HilltopScene className="h-[300px] sm:h-[380px] xl:-mt-[120px] xl:h-[480px]" />
          <div className="bg-[#1d2326]">
            <BottomBar className="page text-white/60" />
          </div>
        </>
      )}
    </footer>
  )
}

function BottomBar({ className = '' }: { className?: string }) {
  return (
    <div className={`flex flex-col items-center gap-3 py-6 text-center text-sm lg:flex-row lg:flex-wrap lg:justify-between lg:text-left ${className}`}>
      <p>© 2026 Shivraj Konkipudi · Designed &amp; Engineered with Care</p>
      <p className="font-mono text-[12px] uppercase tracking-label">React · TypeScript · Tailwind CSS · AI Workflow</p>
    </div>
  )
}
