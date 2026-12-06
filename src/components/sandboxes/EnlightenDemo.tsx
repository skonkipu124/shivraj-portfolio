import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, CalendarDays, Check, Frown, Heart, Laugh, Meh, Phone, Smile, Annoyed } from 'lucide-react'
import { useId, useState } from 'react'
import { EASE } from '../../lib/motion'
import BrowserFrame from '../BrowserFrame'

const REASONS = ['Feeling anxious', 'Low mood', 'Trouble sleeping', 'Stress at work', 'Relationships', 'Not sure yet']
const FORMATS = ['Video', 'In person', 'Either']
const MOODS = [
  { word: 'Struggling', Icon: Frown },
  { word: 'Low', Icon: Annoyed },
  { word: 'Okay', Icon: Meh },
  { word: 'Good', Icon: Smile },
  { word: 'Great', Icon: Laugh },
]
const STEPS = ['What brings you here', 'Today’s check-in', 'Your care plan']

function Chip({ on, children, onClick }: { on: boolean; children: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 text-[14px] font-medium transition-colors duration-200 ${
        on ? 'border-teal bg-teal-tint text-teal' : 'border-line bg-surface text-ink hover:border-teal'
      }`}
    >
      {on && <Check size={14} aria-hidden />}
      {children}
    </button>
  )
}

export default function EnlightenDemo({ compact = false }: { compact?: boolean }) {
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const [reasons, setReasons] = useState<string[]>(['Feeling anxious'])
  const [format, setFormat] = useState('Video')
  const [mood, setMood] = useState(2)
  const [sleep, setSleep] = useState(6)
  const [note, setNote] = useState('')
  const sliderId = useId()
  const sleepId = useId()

  const go = (n: number) => {
    setDir(n > step ? 1 : -1)
    setStep(n)
  }
  const toggle = (r: string) => setReasons((xs) => (xs.includes(r) ? xs.filter((x) => x !== r) : [...xs, r]))
  const MoodIcon = MOODS[mood].Icon
  const focus = reasons.length ? reasons.filter((r) => r !== 'Not sure yet').slice(0, 2) : []

  return (
    <div className={compact ? '' : 'card p-3 sm:p-5'}>
      <BrowserFrame title="Enlighten Me · Patient web app" badge="Synthetic data">
        <div className="bg-well p-3 sm:p-6">
          <div className="mx-auto max-w-[560px]">
            {/* Stepper */}
            <ol className="mb-5 grid grid-cols-3 gap-2" aria-label="Progress">
              {STEPS.map((s, i) => (
                <li key={s}>
                  <button
                    onClick={() => go(i)}
                    aria-current={i === step ? 'step' : undefined}
                    className="group w-full min-h-[44px] text-left"
                  >
                    <span className="block h-1 overflow-hidden rounded-full bg-line">
                      <motion.span
                        className="block h-full bg-teal"
                        initial={false}
                        animate={{ width: i <= step ? '100%' : '0%' }}
                        transition={{ duration: 0.45, ease: EASE }}
                      />
                    </span>
                    <span className={`mt-1.5 block text-[12px] ${i === step ? 'font-semibold text-ink' : 'text-muted group-hover:text-ink'}`}>
                      {i + 1}. {s}
                    </span>
                  </button>
                </li>
              ))}
            </ol>

            <div className="relative overflow-hidden rounded-xl border border-line bg-surface">
              <AnimatePresence mode="wait" custom={dir} initial={false}>
                <motion.div
                  key={step}
                  custom={dir}
                  initial={{ opacity: 0, x: 16 * dir }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 * dir }}
                  transition={{ duration: 0.38, ease: EASE }}
                  className="p-5 sm:p-6"
                >
                  {step === 0 && (
                    <fieldset>
                      <legend className="font-display text-[20px] font-bold leading-snug text-ink">What brings you here today?</legend>
                      <p className="mt-1 text-[14px] text-body">Choose any that feel true. You can skip this and come back.</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {REASONS.map((r) => (
                          <Chip key={r} on={reasons.includes(r)} onClick={() => toggle(r)}>
                            {r}
                          </Chip>
                        ))}
                      </div>
                      <p className="mt-5 text-[14px] font-medium text-ink">How would you like to meet?</p>
                      <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Session format">
                        {FORMATS.map((f) => (
                          <Chip key={f} on={format === f} onClick={() => setFormat(f)}>
                            {f}
                          </Chip>
                        ))}
                      </div>
                    </fieldset>
                  )}

                  {step === 1 && (
                    <div>
                      <h4 className="text-[20px] font-bold leading-snug">How are you feeling right now?</h4>
                      <p className="mt-1 text-[14px] text-body">One slider, one optional note. That’s the whole check-in.</p>
                      <div className="mt-5 flex items-center gap-4">
                        <motion.span
                          key={mood}
                          initial={{ scale: 0.9, opacity: 0.6 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.3, ease: EASE }}
                          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-teal-line bg-teal-tint text-teal"
                          aria-hidden
                        >
                          <MoodIcon size={28} />
                        </motion.span>
                        <div className="min-w-0 flex-1">
                          <label htmlFor={sliderId} className="flex items-baseline justify-between">
                            <span className="text-[14px] font-medium text-ink">Mood</span>
                            <span className="font-display text-[18px] font-bold text-teal">{MOODS[mood].word}</span>
                          </label>
                          <input
                            id={sliderId}
                            type="range"
                            min={0}
                            max={4}
                            step={1}
                            value={mood}
                            onChange={(e) => setMood(Number(e.target.value))}
                            aria-valuetext={`${MOODS[mood].word}, ${mood + 1} of 5`}
                            className="mt-2 h-11 w-full cursor-pointer accent-teal"
                          />
                          <div className="flex justify-between text-[11px] text-muted" aria-hidden>
                            <span>Struggling</span>
                            <span>Great</span>
                          </div>
                        </div>
                      </div>
                      <div className="mt-5">
                        <label htmlFor={sleepId} className="flex items-baseline justify-between text-[14px] font-medium text-ink">
                          Hours of sleep last night <span className="font-mono text-[13px] text-teal">{sleep}h</span>
                        </label>
                        <input
                          id={sleepId}
                          type="range"
                          min={0}
                          max={12}
                          value={sleep}
                          onChange={(e) => setSleep(Number(e.target.value))}
                          aria-valuetext={`${sleep} hours`}
                          className="mt-1 h-11 w-full cursor-pointer accent-teal"
                        />
                      </div>
                      <label className="mt-3 block text-[14px] font-medium text-ink">
                        Anything you want your provider to know? <span className="font-normal text-muted">(optional)</span>
                        <textarea
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          rows={2}
                          className="mt-1.5 block w-full resize-none rounded-lg border border-line px-3 py-2 text-[16px] font-normal text-ink focus:border-teal focus:outline-none"
                          placeholder="e.g. Work deadline this week"
                        />
                      </label>
                    </div>
                  )}

                  {step === 2 && (
                    <div>
                      <p className="font-mono text-[10.5px] font-semibold uppercase tracking-label text-teal">Matched care plan</p>
                      <h4 className="mt-1 text-[20px] font-bold leading-snug">Here’s a calm place to start.</h4>
                      <div className="mt-4 flex items-start gap-3 rounded-lg border border-line p-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-subtle font-display text-[14px] font-bold text-ink">
                          LO
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold text-ink">Lena Ortiz, LCSW</p>
                          <p className="text-[13px] text-muted">Therapist · {format === 'In person' ? 'In person' : 'Video'} · Sample provider</p>
                          <ul className="mt-2 flex flex-wrap gap-1.5">
                            {[...(focus.length ? focus : ['General support']), format === 'Either' ? 'Video or in person' : format, 'Evenings available'].map((t) => (
                              <li key={t} className="rounded-full border border-teal-line bg-teal-tint px-2 py-0.5 text-[12px] text-teal">
                                {t}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      <ul className="mt-4 space-y-2 text-[14px]">
                        <li className="flex items-start gap-2">
                          <CalendarDays size={16} className="mt-0.5 shrink-0 text-teal" aria-hidden />
                          <span>
                            <span className="font-medium text-ink">First session:</span> Thu, 6:30 PM · 50 min
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Heart size={16} className="mt-0.5 shrink-0 text-teal" aria-hidden />
                          <span>
                            <span className="font-medium text-ink">Today’s check-in:</span> {MOODS[mood].word}, {sleep}h sleep
                            {note && <span className="text-muted"> · “{note.slice(0, 40)}{note.length > 40 ? '…' : ''}”</span>}
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check size={16} className="mt-0.5 shrink-0 text-teal" aria-hidden />
                          <span>
                            <span className="font-medium text-ink">Small step:</span>{' '}
                            {mood <= 1 ? 'A 5-minute grounding exercise before bed' : 'Keep a short evening check-in for 3 days'}
                          </span>
                        </li>
                      </ul>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className="flex items-center justify-between gap-2 border-t border-line px-5 py-3">
                <button
                  onClick={() => go(Math.max(0, step - 1))}
                  disabled={step === 0}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-[14px] font-medium text-body hover:text-ink disabled:opacity-40"
                >
                  <ArrowLeft size={15} aria-hidden /> Back
                </button>
                {step < 2 ? (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => go(step + 1)}
                      className="inline-flex min-h-[44px] items-center px-3 text-[14px] font-medium text-muted hover:text-ink"
                    >
                      Skip
                    </button>
                    <button onClick={() => go(step + 1)} className="btn-primary !text-[14px]">
                      Continue <ArrowRight size={15} aria-hidden />
                    </button>
                  </div>
                ) : (
                  <button onClick={() => go(0)} className="btn-secondary !text-[14px]">
                    Start over
                  </button>
                )}
              </div>
            </div>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[12.5px] text-body">
              <Phone size={13} aria-hidden className="text-teal" /> In crisis? Call or text <strong className="text-ink">988</strong> any time.
            </p>
          </div>
        </div>
      </BrowserFrame>
    </div>
  )
}
