import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import { Check, ClipboardCheck, Printer, TriangleAlert } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { EASE } from '../../lib/motion'
import BrowserFrame from '../BrowserFrame'

/* Compact, coded preview of AuthCare for the Home card, in the app's own colors. All data is synthetic. */

const LEVEL = { urgent: '#C2282D', ready: '#144066', work: '#DD6B20', done: '#1F8F75' }
const PATIENTS = [
  { name: 'Marcus Chen', next: 'Respond today', color: LEVEL.urgent },
  { name: 'Elena Rossi', next: 'Submit', color: LEVEL.ready },
  { name: 'Maya Alvarez', next: '', color: LEVEL.work },
  { name: 'Robert Hayes', next: 'Call the payer', color: LEVEL.work },
  { name: 'Hannah Lee', next: 'Nothing open', color: LEVEL.done },
]
/** What Maya's row says at each step of the loop. */
const MAYA = ['Missing: HbA1c', 'Lab replied', 'Send to sign', 'Submit']
const LAST = MAYA.length - 1

function Criterion({ label, met, missing }: { label: string; met: boolean; missing: string }) {
  return (
    <li className={`flex items-center gap-1.5 border-t border-[#C4DED5] px-2.5 py-2 transition-colors duration-500 ${met ? '' : 'bg-white'}`}>
      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded text-white transition-colors duration-500" style={{ background: met ? LEVEL.done : LEVEL.work }}>
        {met ? <Check size={10} strokeWidth={3} /> : <TriangleAlert size={9} strokeWidth={2.5} />}
      </span>
      <span className="min-w-0 flex-1 truncate text-[10.5px] font-medium">{label}</span>
      <span className="shrink-0 text-[9.5px] font-medium" style={{ color: met ? '#14694F' : '#9A4508' }}>{met ? 'Met' : missing}</span>
    </li>
  )
}

export function AuthcarePreview() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const reduce = useReducedMotion()
  const [step, setStep] = useState(0)
  useEffect(() => {
    if (!inView || reduce) return
    const t = window.setTimeout(() => setStep((s) => (s + 1) % MAYA.length), step === LAST ? 3000 : 2100)
    return () => window.clearTimeout(t)
  }, [step, inView, reduce])
  // With reduced motion, hold the step that tells the story by itself: the reply beside the rule.
  const at = reduce ? 1 : step
  const lab = at >= 2
  const signed = at >= LAST
  const met = 2 + Number(lab) + Number(signed)

  return (
    <BrowserFrame title="authcare.vercel.app">
      <div
        ref={ref}
        role="img"
        aria-label="AuthCare in use: a faxed lab result arrives, completes the missing criterion, the provider signs, and the request is ready to submit."
        className="h-[280px] overflow-hidden bg-white text-[#25282D] sm:h-[320px]"
      >
        <div className="flex h-full flex-col" aria-hidden>
          <div className="flex h-7 shrink-0 items-center gap-2 bg-[#28292D] px-3 text-white">
            <span className="font-display text-[11.5px] font-bold">AuthCare</span>
            <span className="rounded bg-[#D9F1E8] px-1.5 py-px text-[9px] font-medium text-[#14523F]">Demo data</span>
          </div>
          <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,0.95fr)_minmax(0,1fr)_minmax(0,1.2fr)]">
            <div className="flex min-w-0 flex-col bg-[#DCE8F1]">
              <p className="flex items-center gap-1.5 bg-[#C9DAE7] px-2.5 py-2 text-[10.5px] font-semibold">
                <Printer size={11} className="text-[#144066]" /> Faxes
              </p>
              <div className="relative flex-1 p-2.5">
                <AnimatePresence initial={false}>
                  {at > 0 && (
                    <motion.div
                      key="lab"
                      initial={{ opacity: 0, y: -18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.5, ease: EASE }}
                      className="absolute inset-x-2.5 top-2.5 rounded-sm bg-[#FFFEFA] p-2.5 shadow-[0_6px_16px_-8px_rgba(20,40,60,0.5)]"
                    >
                      <p className="border-b border-[#25282D] pb-1 text-[10.5px] font-bold">Lab report</p>
                      <p className="mt-1.5 truncate text-[9.5px] text-[#5A6068]">Maya Alvarez</p>
                      <p className="mt-1.5 rounded-[2px] border border-[#1F8F75] bg-[#E0F3EC] px-1 py-0.5 text-[10px] font-semibold">HbA1c 8.1%</p>
                      <p className="mt-1.5 truncate text-[9.5px] text-[#5A6068]">6 days old</p>
                      <span className="mt-2 block h-1 w-4/5 rounded bg-[#E2DFD3]" />
                      <span className="mt-1.5 block h-1 w-3/5 rounded bg-[#E2DFD3]" />
                    </motion.div>
                  )}
                </AnimatePresence>
                {at === 0 && <p className="text-[10px] leading-snug text-[#4A5A68]">Request sent. Waiting for the lab.</p>}
              </div>
            </div>

            <div className="min-w-0 border-x border-[#D5D8DC]">
              <p className="px-2.5 py-2 text-[10.5px] font-semibold">Patients</p>
              <ul>
                {PATIENTS.map((p) => {
                  const maya = !p.next
                  return (
                    <li key={p.name} className={`flex gap-2 border-t border-[#E6E3DA] py-1.5 pl-2 pr-1.5 ${maya ? 'bg-[#F8F5EC]' : ''}`}>
                      <span className="w-[3px] shrink-0 rounded transition-colors duration-500" style={{ background: maya && signed ? LEVEL.ready : p.color }} />
                      <span className="min-w-0">
                        <span className="block truncate text-[10.5px] font-semibold leading-[1.35]">{p.name}</span>
                        <span className="block truncate text-[9.5px] leading-[1.35] text-[#5A6068]">{maya ? MAYA[at] : p.next}</span>
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>

            <div className="flex min-w-0 flex-col bg-[#E3F1EC]">
              <p className="flex items-center gap-1.5 whitespace-nowrap bg-[#C9E2D9] px-2.5 py-2 text-[10.5px] font-semibold">
                <ClipboardCheck size={11} className="hidden shrink-0 text-[#144066] sm:block" /> Prior authorization
              </p>
              <p className="flex justify-between gap-2 px-2.5 py-2 text-[10.5px] font-semibold">
                <span className="truncate">Mounjaro</span>
                <span className="shrink-0 font-medium tabular-nums text-[#4C5C56]">{met} of 4</span>
              </p>
              <ul className="border-b border-[#C4DED5]">
                <Criterion label="Diagnosis" met missing="" />
                <Criterion label="Metformin" met missing="" />
                <Criterion label="HbA1c" met={lab} missing="Not met" />
                <Criterion label="Signature" met={signed} missing="Needed" />
              </ul>
              <p
                className={`mx-2.5 mb-2.5 mt-auto rounded-md py-1.5 text-center text-[10.5px] font-semibold transition-colors duration-500 ${
                  signed ? 'bg-[#144066] text-white' : 'border border-[#B9D3C9] text-[#566B62]'
                }`}
              >
                Submit to payer
              </p>
            </div>
          </div>
        </div>
      </div>
    </BrowserFrame>
  )
}
