import { useInView } from 'framer-motion'
import { lazy, useRef } from 'react'
import { Reveal } from '../lib/motion'
import LazyScene from './LazyScene'
import { useTheme } from '../lib/theme'
import LocationLine from './LocationLine'
import { ContactRow } from './ContactActions'

// The drawings are a good share of the site's code and sit at the very bottom, so they load on the way down.
const CapricornPoster = lazy(() => import('./CapricornPoster'))
const AutumnScene = lazy(() => import('./AutumnScene'))
const NightLakeScene = lazy(() => import('./NightLakeScene'))
const NightSky = lazy(() => import('./NightSky'))

export default function Footer() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref)
  const { theme } = useTheme()
  const light = theme === 'light'
  return (
    <footer ref={ref} id="contact" data-sky className={`relative mt-24 border-t border-line ${light ? 'bg-surface' : 'night-sky'}`}>
      {!light && (
        <LazyScene className="pointer-events-none absolute inset-0">
          <NightSky />
        </LazyScene>
      )}
      {/* top hairline + soft glow that drift slowly left to right (dark mode only) */}
      <div className="pointer-events-none absolute inset-x-0 -top-px hidden h-[320px] overflow-hidden dark:block" aria-hidden>
        <div className="absolute inset-x-0 top-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgb(var(--c-teal) / 0.25), transparent)' }} />
        <div className="footer-sweep absolute left-0 top-0 h-[300px] w-[1280px]" style={{ animationPlayState: inView ? 'running' : 'paused' }}>
          <div className="absolute inset-x-0 top-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgb(var(--c-teal) / 0.8), transparent)' }} />
          <div className="absolute inset-0" style={{ background: 'radial-gradient(640px 280px at 50% 0%, var(--footer-glow, rgba(40,70,190,0.3)), transparent 100%)' }} />
        </div>
      </div>
      <div className={`page relative z-10 pt-16 sm:pt-20 ${light ? 'pb-6' : 'pb-4'}`}>
        {/* dark mode splits into two equal halves: the invitation, and the Capricorn poster at the same height */}
        <div className={light ? '' : 'grid gap-10 sm:gap-14 lg:grid-cols-2 lg:gap-16'}>
          <Reveal className="mx-auto flex w-full max-w-[720px] flex-col text-center lg:mx-0 lg:text-left">
            <h2 data-quiet className={`text-[30px] font-bold leading-[1.15] ${light ? 'sm:text-[38px]' : ''}`}>
              Hiring for a Healthcare Product Engineer or UX/UI Designer?
            </h2>
            <p data-quiet className="mx-auto mt-4 max-w-read text-[17px] lg:mx-0">
              Authorized to work in the U.S. under{' '}
              <span className="whitespace-nowrap">F-1</span> STEM OPT (<span className="whitespace-nowrap">E-Verify</span> eligible). Let's build{' '}
              <span className="whitespace-nowrap">high-trust</span> clinical software.
            </p>
            <div data-quiet>
              <LocationLine className="mt-3" split={!light} />
            </div>
            <ContactRow className="mt-8 justify-center lg:mt-auto lg:justify-start lg:pt-8" />
          </Reveal>
          {!light && (
            <div className="relative mx-auto h-[215px] w-full max-w-[520px] sm:h-[360px] lg:h-auto lg:min-h-[305px] lg:max-w-none">
              <p className="sr-only">Capricorn, the goat: patient, independent, reliable.</p>
              <LazyScene className="absolute inset-0">
                <CapricornPoster className="h-full" />
              </LazyScene>
            </div>
          )}
        </div>
      </div>
      {light ? (
        <>
          {/* autumn meadow: leaves blow past the pointer, and the trees' leaves lean away from it */}
          <LazyScene className="h-[300px] sm:h-[380px] xl:-mt-[120px] xl:h-[480px]">
            <AutumnScene className="h-full" />
          </LazyScene>
          {/* the scene's front band of grass, continued (same green as GROUND in AutumnScene) */}
          <div className="bg-[#3B7A24]">
            <BottomBar className="page text-white/90" />
          </div>
        </>
      ) : (
        <>
          {/* night lake under the Capricorn: the water ripples where the pointer moves over it */}
          <div data-land className="relative">
            <LazyScene className="h-[240px] sm:h-[300px] lg:h-[340px] xl:h-[380px]">
              <NightLakeScene className="h-full" />
            </LazyScene>
          </div>
          {/* the scene's near shore, continued (same colour as SHORE in NightLakeScene) */}
          <div className="relative bg-[#05090F]">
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
