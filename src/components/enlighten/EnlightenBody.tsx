import { useEffect } from 'react'
import { Compass, Layers, Lightbulb, ShieldAlert, Users } from 'lucide-react'
import type { CaseStudy } from '../../data/cases'
import { CASE_MEDIA, CASE_PROCESS } from '../../data/media'
import { Reveal } from '../../lib/motion'
import { BeforeAfter, SectionHead, Surface } from '../case/CaseParts'
import KeyDecisions from '../case/KeyDecisions'
import ZoomImage from '../ZoomImage'
import FigmaPrototype from '../sandboxes/FigmaPrototype'
import EmergencyShowcase from './EmergencyShowcase'
import EnlightenFlow from './EnlightenFlow'
import MotionVideo from './MotionVideo'
import enPoster from '../../assets/enlighten-me/01-homepage.webp'
import enVideo from '../../assets/enlighten-me/brand-video.mp4'
import enVideoPoster from '../../assets/enlighten-me/brand-poster.jpg'

export const SECTIONS = [
  { id: 'problem', n: '01', label: 'Problem & Research' },
  { id: 'process', n: '02', label: 'Design Process' },
  { id: 'solution', n: '03', label: 'The Solution' },
  { id: 'safety', n: '04', label: 'Designing for Safety' },
  { id: 'impact', n: '05', label: 'Outcomes & Learnings' },
]

const PROBLEM_ICON = { 'Cognitive Load': Compass, 'System Fragmentation': Layers, 'Compliance / Error Risk': ShieldAlert }

const RESEARCH = [
  { icon: Users, k: 'Interviews', v: '11 people: 8 classmates and 3 teachers' },
  { icon: Layers, k: 'Competitive scan', v: 'Calm and Headspace, the leading wellness apps' },
  { icon: Lightbulb, k: 'Ideation', v: 'Double Diamond, user stories, and Crazy 8s' },
]

function SubHead({ title, intro }: { title: string; intro?: string }) {
  return (
    <Reveal className="mb-5 max-w-[720px]">
      <h3 className="text-[22px] font-bold leading-tight sm:text-[24px]">{title}</h3>
      {intro && <p className="mt-2 text-[15.5px]">{intro}</p>}
    </Reveal>
  )
}

/** EnlightenME reads as a design story: problem, process, solution, safety, then outcomes. */
export default function EnlightenBody({ c }: { c: CaseStudy }) {
  // Page-level EnlightenME palette (see index.css); removed when leaving the case study.
  useEffect(() => {
    document.documentElement.classList.add('theme-enlighten')
    return () => document.documentElement.classList.remove('theme-enlighten')
  }, [])
  const process = CASE_PROCESS[c.slug] ?? []
  const media = CASE_MEDIA[c.slug] ?? []
  return (
    <>
      <div className="page pt-10">
        <Reveal className="card p-6 sm:p-8">
          <KeyDecisions c={c} />
        </Reveal>
      </div>

      {/* 01 Problem & research */}
      <section id="problem" className="page pt-16" style={{ scrollMarginTop: 68 }}>
        <SectionHead
          n="01"
          title="The problem & what I heard"
          intro="I started with the people this was for: young adults who need support but find traditional counseling hard to reach."
        />
        <Reveal className="card grid divide-y divide-line overflow-hidden sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {RESEARCH.map((r) => (
            <div key={r.k} className="flex gap-3 p-5">
              <r.icon size={18} className="mt-0.5 shrink-0 text-teal" aria-hidden />
              <div>
                <p className="label">{r.k}</p>
                <p className="mt-1 text-[15px] text-ink">{r.v}</p>
              </div>
            </div>
          ))}
        </Reveal>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {c.problems.map((p, i) => {
            const Icon = PROBLEM_ICON[p.kind]
            return (
              <Reveal key={p.kind} delay={i * 0.06} className="card p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-teal-line bg-teal-tint text-teal">
                  <Icon size={18} aria-hidden />
                </span>
                <p className="label mt-5">{p.label ?? p.kind}</p>
                <h3 className="mt-1.5 text-[18px] font-semibold leading-snug">{p.title}</h3>
                <p className="mt-2 text-[15px]">{p.body}</p>
              </Reveal>
            )
          })}
        </div>
        <div className="mt-10">
          <SubHead title="Where typical apps fall short" intro="Toggle between the experience people described and the one EnlightenME offers." />
          <Reveal>
            <BeforeAfter c={c} labels={['Typical wellness apps', 'EnlightenME']} />
          </Reveal>
        </div>
      </section>

      {/* 02 Design process */}
      <section id="process" className="page pt-20" style={{ scrollMarginTop: 68 }}>
        <SectionHead n="02" title="Design process" intro="From the first mood board to the final style, including the version I changed after the first round of testing." />
        <div role="list" className="space-y-4">
          {process.map((p, i) => (
            <Reveal key={p.title} role="listitem" className="card grid overflow-hidden md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <div className="flex flex-col justify-center gap-2 p-5 sm:p-6">
                <p className="font-mono text-[12px] uppercase tracking-label text-teal">Step {i + 1}</p>
                <h3 className="text-[18px] font-semibold text-ink">{p.title}</h3>
                <p className="text-[15px]">{p.body}</p>
              </div>
              <div className="glass-deep flex items-center justify-center border-t border-line bg-subtle p-4 md:border-l md:border-t-0">
                <ZoomImage
                  src={p.image}
                  alt={p.alt}
                  title={p.title}
                  width={p.width}
                  height={p.height}
                  className="w-full"
                  // at most 460px tall; set as a width so the space is right before the picture loads
                  style={p.tall ? { maxWidth: Math.round((460 * p.width) / p.height) } : undefined}
                >
                  <img
                    src={p.image}
                    alt={p.alt}
                    width={p.width}
                    height={p.height}
                    loading="lazy"
                    className={`h-auto w-full rounded-lg object-contain ${p.tall ? '' : 'max-h-[380px]'}`}
                  />
                </ZoomImage>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 03 Solution */}
      <section id="solution" className="page pt-20" style={{ scrollMarginTop: 68 }}>
        <SectionHead
          n="03"
          title="The solution"
          intro="Three moves: build a buddy that feels like yours, talk to it whenever you need, and reach real people when you want more than a chat."
        />
        <EnlightenFlow />
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {c.executionNotes.map((n, i) => (
            <Reveal key={n.title} delay={i * 0.06} className="border-t-2 border-teal pt-4">
              <h3 className="text-[16.5px] font-semibold">{n.title}</h3>
              <p className="mt-1.5 text-[15px]">{n.body}</p>
            </Reveal>
          ))}
        </div>

        <div className="mt-14">
          <SubHead title="Try the prototype" intro={c.executionIntro} />
          <Reveal>
            <FigmaPrototype url={c.prototypeUrl!} title={c.title} poster={enPoster} />
          </Reveal>
        </div>

        {media.length > 0 && (
          <div className="mt-14">
            <SubHead title="Final screens" />
            <div className="grid gap-4 sm:grid-cols-2">
              {media.map((m) => (
                <Reveal key={m.src} className="card overflow-hidden">
                  <ZoomImage src={m.src} alt={m.caption} title={m.caption.split(':')[0]} width={m.width} height={m.height} className="w-full">
                    <img src={m.src} alt={m.caption} width={m.width} height={m.height} className="h-auto w-full" loading="lazy" />
                  </ZoomImage>
                  <p className="border-t border-line px-4 py-3 text-[13.5px] text-muted">{m.caption}</p>
                </Reveal>
              ))}
            </div>
          </div>
        )}

        <div className="mt-14">
          <SubHead title="Brand video" intro="A 20-second promo I animated in After Effects, walking through the homepage, buddy customization, and chat on device mockups." />
          <MotionVideo
            id="duK3TT3Ldvw"
            title="EnlightenME brand video"
            caption="EnlightenME brand video, animated in After Effects."
            fallbackSrc={enVideo}
            poster={enVideoPoster}
          />
        </div>

        <Surface c={c} labels={['On screen', 'What people see and touch', 'Behind the screen', 'What the design relies on underneath']} />
      </section>

      {/* 04 Safety */}
      <section id="safety" className="page pt-20" style={{ scrollMarginTop: 68 }}>
        <SectionHead
          n="04"
          title="Designing for safety"
          intro="An AI companion will meet people on their worst nights. The original prototype placed an Emergency button but stopped there, so for this case study I designed what happens next, in the same Style 2 system. Try it: tap Emergency."
        />
        <EmergencyShowcase />
      </section>
    </>
  )
}
