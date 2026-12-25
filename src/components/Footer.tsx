import { useInView } from 'framer-motion'
import { lazy, useRef } from 'react'
import { Reveal } from '../lib/motion'
import LazyScene from './LazyScene'
import { useTheme } from '../lib/theme'
import LocationLine from './LocationLine'
import { CopyEmailButton, GitHubLink, LinkedInLink, ResumeDownload } from './ContactActions'

// The drawings are a good share of the site's code and sit at the very bottom, so they load on the way down.
const CapricornLine = lazy(() => import('./CapricornLine'))
const HealingGardenScene = lazy(() => import('./HealingGardenScene'))
const MoonlitGardenScene = lazy(() => import('./MoonlitGardenScene'))

export default function Footer() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref)
  const { theme } = useTheme()
  const light = theme === 'light'
  return (
    <footer ref={ref} id="contact" className="relative mt-24 border-t border-line bg-surface">
      {/* top hairline + soft glow that drift slowly left to right (dark mode only) */}
      <div className="pointer-events-none absolute inset-x-0 -top-px hidden h-[320px] overflow-hidden dark:block" aria-hidden>
        <div className="absolute inset-x-0 top-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgb(var(--c-teal) / 0.25), transparent)' }} />
        <div className="footer-sweep absolute left-0 top-0 h-[300px] w-[1280px]" style={{ animationPlayState: inView ? 'running' : 'paused' }}>
          <div className="absolute inset-x-0 top-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgb(var(--c-teal) / 0.8), transparent)' }} />
          <div className="absolute inset-0" style={{ background: 'radial-gradient(640px 280px at 50% 0%, var(--footer-glow, rgba(40,120,130,0.26)), transparent 100%)' }} />
        </div>
      </div>
      <div className={`page relative z-10 pt-16 sm:pt-20 ${light ? 'pb-6' : 'pb-4'}`}>
        <div className="flex flex-col items-center lg:flex-row lg:gap-12">
        <Reveal className="mx-auto max-w-[720px] text-center lg:mx-0 lg:flex-1 lg:text-left">
          <h2 className="text-[30px] font-bold leading-[1.15] sm:text-[38px]">
            Hiring for a Healthcare Product Engineer or UX/UI Designer?
          </h2>
          <p className="mx-auto mt-4 max-w-read text-[17px] lg:mx-0">
            Authorized to work in the U.S. under F-1 STEM OPT (E-Verify eligible). Let's build high-trust clinical software.
          </p>
          <LocationLine className="mt-3" />
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <CopyEmailButton />
            <LinkedInLink />
            <GitHubLink />
            <ResumeDownload />
          </div>
        </Reveal>
        {/* Capricorn line drawing with its constellation, centred in the space beside the text (dark mode only) */}
        {!light && (
          <div className="pointer-events-none order-first mb-8 flex w-full justify-center lg:order-none lg:mb-0 lg:w-[34%] lg:shrink-0" aria-hidden>
            <LazyScene className="h-[220px] sm:h-[260px] lg:h-[320px] xl:h-[360px]">
              <CapricornLine className="h-full w-auto" />
            </LazyScene>
          </div>
        )}
        </div>
      </div>
      {light ? (
        <>
          {/* healing garden: leaves blow past the pointer, and the flowers and the trees' leaves lean away from it */}
          <LazyScene className="h-[300px] sm:h-[380px] xl:-mt-[120px] xl:h-[480px]">
            <HealingGardenScene className="h-full" />
          </LazyScene>
          {/* the scene's front band of grass, continued (same green as GROUND in HealingGardenScene) */}
          <div className="bg-[#35634B]">
            <BottomBar className="page text-white/90" />
          </div>
        </>
      ) : (
        <>
          {/* the same garden by moonlight, on a lake under the Capricorn: the water ripples where the pointer moves over it */}
          <LazyScene className="h-[240px] sm:h-[300px] lg:h-[340px] xl:h-[380px]">
            <MoonlitGardenScene className="h-full" />
          </LazyScene>
          {/* the scene's near shore, continued (same colour as SHORE in MoonlitGardenScene) */}
          <div className="bg-[#050E12]">
            <BottomBar className="page text-muted" />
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
