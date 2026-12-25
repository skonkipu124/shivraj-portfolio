import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { SHOT, STAGES, type Stage } from '../../data/authcare'
import { EASE } from '../../lib/motion'

const VERDICT: Record<Stage['verdict'], string> = {
  Start: 'border-line bg-subtle text-body',
  Kept: 'border-ok/30 bg-ok/10 text-ok',
  'Partly kept': 'border-warn-line bg-warn-tint text-warn',
  Dropped: 'border-danger-line bg-danger-tint text-danger',
  Final: 'border-teal-line bg-teal-tint text-teal',
}

/** Nine builds of the app. Pick one from the strip, or step through them in order. */
export default function Evolution() {
  const [at, setAt] = useState(0)
  const strip = useRef<HTMLDivElement>(null)
  const s = STAGES[at]
  const last = STAGES.length - 1

  // Keep the selected thumbnail in view without moving the page.
  useEffect(() => {
    const el = strip.current
    const tab = el?.children[at] as HTMLElement | undefined
    if (el && tab) el.scrollTo({ left: tab.offsetLeft - (el.clientWidth - tab.clientWidth) / 2, behavior: 'smooth' })
  }, [at])

  const onKey = (e: KeyboardEvent) => {
    const to = { ArrowRight: Math.min(at + 1, last), ArrowLeft: Math.max(at - 1, 0), Home: 0, End: last }[e.key]
    if (to === undefined) return
    e.preventDefault()
    setAt(to)
    ;(strip.current?.children[to] as HTMLElement | undefined)?.focus({ preventScroll: true })
  }

  return (
    <div className="card overflow-hidden">
      <div
        ref={strip}
        role="tablist"
        aria-label="Versions of the app"
        onKeyDown={onKey}
        className="relative flex gap-2 overflow-x-auto border-b border-line p-3 sm:p-4"
      >
        {STAGES.map((x, i) => (
          <button
            key={x.name}
            role="tab"
            id={`stage-tab-${i}`}
            aria-selected={i === at}
            aria-controls="stage-panel"
            tabIndex={i === at ? 0 : -1}
            onClick={() => setAt(i)}
            className={`w-[124px] shrink-0 rounded-xl border p-1.5 text-left transition-colors ${
              i === at ? 'border-teal bg-teal-tint' : 'border-transparent hover:border-line-strong'
            }`}
          >
            <img src={x.image} alt="" {...SHOT} loading="lazy" decoding="async" className={`h-auto w-full rounded-md transition-opacity ${i === at ? '' : 'opacity-70'}`} />
            <span className={`mt-1.5 block px-0.5 text-[12.5px] font-medium leading-tight ${i === at ? 'text-ink' : 'text-muted'}`}>
              {i + 1}. {x.name}
            </span>
          </button>
        ))}
      </div>

      <div id="stage-panel" role="tabpanel" aria-labelledby={`stage-tab-${at}`}>
        <a href={s.image} target="_blank" rel="noreferrer" aria-label={`Open full size: ${s.name}`} className="relative block bg-subtle" style={{ aspectRatio: `${SHOT.width} / ${SHOT.height}` }}>
          <AnimatePresence initial={false}>
            <motion.img
              key={s.name}
              src={s.image}
              alt={s.alt}
              {...SHOT}
              decoding="async"
              loading="lazy"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="absolute inset-0 h-full w-full"
            />
          </AnimatePresence>
        </a>
        <div className="border-t border-line p-5 sm:p-6">
          <p className="mb-3 text-[13px] text-muted sm:hidden">Tap the picture to open it full size.</p>
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <h3 className="text-[20px] font-bold leading-tight sm:text-[22px]">{s.name}</h3>
              <span className={`rounded-full border px-2.5 py-0.5 text-[12.5px] font-semibold ${VERDICT[s.verdict]}`}>{s.verdict}</span>
            </div>
            <div className="flex shrink-0 gap-2">
              <button type="button" onClick={() => setAt(at - 1)} disabled={at === 0} aria-label="Previous version" className={NAV}>
                <ArrowLeft size={18} aria-hidden />
              </button>
              <button type="button" onClick={() => setAt(at + 1)} disabled={at === last} aria-label="Next version" className={NAV}>
                <ArrowRight size={18} aria-hidden />
              </button>
            </div>
          </div>
          <dl className="mt-4 grid gap-4 md:min-h-[104px] md:grid-cols-2 md:gap-8">
            <div>
              <dt className="text-[14px] font-semibold text-teal">What I tried</dt>
              <dd className="mt-1 text-[15.5px]">{s.tried}</dd>
            </div>
            <div>
              <dt className="text-[14px] font-semibold text-teal">What I learned</dt>
              <dd className="mt-1 text-[15.5px]">{s.learned}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  )
}

const NAV =
  'inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-teal hover:text-teal disabled:pointer-events-none disabled:opacity-35'
