import { useInView } from 'framer-motion'
import { BadgeCheck, BriefcaseBusiness, MapPin, type LucideIcon } from 'lucide-react'
import { useRef, type ReactNode } from 'react'
import { SITE } from '../config'
import { Reveal } from '../lib/motion'
import { AutumnScene, CapricornPoster, NightLakeScene, NightSky } from '../lib/scenes'
import LazyScene from './LazyScene'
import { useTheme } from '../lib/theme'
import { ContactRow } from './ContactActions'

export default function Footer() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref)
  const { theme } = useTheme()
  const light = theme === 'light'
  return (
    <footer ref={ref} id="contact" data-sky className={`foot relative mt-24 flex flex-col border-t border-line ${light ? 'bg-surface' : 'night-sky'}`}>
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
      <div className="foot-top page relative z-10">
        {/* dark mode splits into two equal halves: the invitation, and the Capricorn poster at the same height */}
        <div className={light ? '' : 'foot-halves grid lg:grid-cols-2 lg:gap-16'}>
          <Reveal className="mx-auto flex w-full max-w-[720px] flex-col text-center lg:mx-0 lg:text-left">
            <h2 data-quiet className={`foot-title font-bold leading-[1.15] ${light ? 'foot-title-big' : ''}`}>
              <span className="block">Hiring a Product Designer,</span>{' '}
              <span className="block">
                <span className="whitespace-nowrap">UX Engineer,</span> or UX/UI Designer?
              </span>
            </h2>
            <p data-quiet className="foot-text mx-auto max-w-read lg:mx-0">
              Let’s build <span className="whitespace-nowrap">high-trust</span> healthcare products.
            </p>
            <ContactRow address className="foot-links justify-center lg:mt-auto lg:justify-start" />
            {/* xl: one line each, even where the last one reaches a little into the gap between the halves */}
            <ul data-quiet className="foot-details mx-auto w-fit text-muted lg:mx-0 xl:w-max">
              <Detail icon={MapPin}>{SITE.location}</Detail>
              {SITE.workPreference && <Detail icon={BriefcaseBusiness}>{SITE.workPreference}</Detail>}
              <Detail icon={BadgeCheck}>
                Authorized to work in the U.S. under <span className="whitespace-nowrap">F-1 STEM OPT</span>{' '}
                <span className="whitespace-nowrap">(E-Verify employers).</span>
              </Detail>
            </ul>
          </Reveal>
          {!light && (
            <div className="foot-sign relative mx-auto w-full max-w-[520px] lg:max-w-none">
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
          <LazyScene className="foot-scene foot-scene-meadow">
            <AutumnScene className="absolute inset-0 h-full" />
          </LazyScene>
          {/* the scene's front band of grass, continued (same green as GROUND in AutumnScene) */}
          <div className="bg-[#3B7A24]">
            <BottomBar className="page text-white/90" />
          </div>
        </>
      ) : (
        <>
          {/* night lake under the Capricorn: the water ripples where the pointer moves over it */}
          <div data-land className="foot-scene">
            <LazyScene className="absolute inset-0">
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

/** One fact under the contact buttons. The icons form a column where the text is left-aligned; centered text goes without. */
function Detail({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <li className="lg:flex lg:gap-2.5">
      <Icon className="foot-details-icon hidden shrink-0 text-teal lg:block" aria-hidden />
      <span className="block text-balance">{children}</span>
    </li>
  )
}

function BottomBar({ className = '' }: { className?: string }) {
  return (
    <div className={`foot-bar flex flex-col items-center text-center lg:flex-row lg:flex-wrap lg:justify-between lg:text-left ${className}`}>
      <p>© 2026 Shivraj Konkipudi · Designed &amp; Engineered with Care</p>
      <p className="foot-stack font-mono uppercase tracking-label">React · TypeScript · Tailwind CSS · AI Workflow</p>
    </div>
  )
}
