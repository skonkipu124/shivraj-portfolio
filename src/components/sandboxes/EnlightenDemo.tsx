import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Lock, Sparkles } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { EASE } from '../../lib/motion'
import BrowserFrame from '../BrowserFrame'

/* A coded recreation of the core EnlightenME flow from the Figma prototype. All content is sample data. */

const FOCUS = ['Mental', 'Emotional', 'Spiritual'] as const
type Focus = (typeof FOCUS)[number]

const LANGS = [
  { id: 'en', label: 'English', hello: 'Welcome back' },
  { id: 'hi', label: 'हिन्दी', hello: 'फिर से स्वागत है' },
  { id: 'es', label: 'Español', hello: 'Bienvenido de nuevo' },
  { id: 'te', label: 'తెలుగు', hello: 'తిరిగి స్వాగతం' },
] as const
type Lang = (typeof LANGS)[number]['id']

const GUIDES = [
  { name: 'Noor', tone: 'Gentle', line: 'That sounds like a lot to carry. Thank you for putting it into words.' },
  { name: 'Sage', tone: 'Reflective', line: 'What part of today do you keep returning to? That may be where the feeling lives.' },
  { name: 'Kai', tone: 'Direct', line: 'Name one small thing you can control tonight. Start there.' },
] as const

// Mood drives the journal's prompt and its color wash (mood-adaptive journaling).
const MOODS = [
  { id: 'heavy', label: 'Heavy', tint: 'rgba(99,102,241,0.14)', ring: 'rgba(99,102,241,0.6)', prompt: 'What feels heaviest right now? You don’t have to fix it, just name it.' },
  { id: 'anxious', label: 'Anxious', tint: 'rgba(245,158,11,0.14)', ring: 'rgba(245,158,11,0.65)', prompt: 'What is your mind rehearsing? Write the worry down so it can rest on the page.' },
  { id: 'okay', label: 'Okay', tint: 'rgba(20,184,166,0.14)', ring: 'rgba(20,184,166,0.65)', prompt: 'What kept you steady today? Small things count.' },
  { id: 'light', label: 'Light', tint: 'rgba(56,189,248,0.14)', ring: 'rgba(56,189,248,0.65)', prompt: 'What lifted you today? Capture it so you can come back to it.' },
] as const

const SUGGEST: Record<Focus, (lang: Lang) => string> = {
  Mental: () => '5-minute box breathing before bed',
  Emotional: () => 'A short gratitude note to someone you trust',
  Spiritual: (lang) =>
    lang === 'hi' || lang === 'te'
      ? 'Morning pranayama with a one-line intention'
      : lang === 'es'
        ? 'A quiet evening reflexión by candlelight'
        : 'A 10-minute mindful walk without your phone',
}

const STEPS = ['Personalize', 'Journal', 'Your space']

function Pill({ on, children, onClick }: { on: boolean; children: ReactNode; onClick: () => void }) {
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

export default function EnlightenDemo() {
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const [focus, setFocus] = useState<Focus[]>(['Emotional'])
  const [lang, setLang] = useState<Lang>('en')
  const [guideIdx, setGuideIdx] = useState(0)
  const [moodIdx, setMoodIdx] = useState(2)
  const [entry, setEntry] = useState('')
  const [reply, setReply] = useState<'idle' | 'typing' | 'done'>('idle')
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const guide = GUIDES[guideIdx]
  const mood = MOODS[moodIdx]
  const language = LANGS.find((l) => l.id === lang)!

  const go = (n: number) => {
    setDir(n > step ? 1 : -1)
    setStep(n)
  }
  const toggleFocus = (f: Focus) => setFocus((xs) => (xs.includes(f) ? xs.filter((x) => x !== f) : [...xs, f]))
  const reflect = () => {
    setReply('typing')
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setReply('done'), 1400)
  }

  return (
    <div className="card p-3 sm:p-5">
      <BrowserFrame title="EnlightenME · Wellness web platform" badge="Sample data">
        <motion.div
          className="p-3 sm:p-6"
          animate={{ backgroundColor: step === 1 ? mood.tint : 'rgba(0,0,0,0)' }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          <div className="mx-auto max-w-[580px]">
            <ol className="mb-5 grid grid-cols-3 gap-2" aria-label="Progress">
              {STEPS.map((s, i) => (
                <li key={s}>
                  <button onClick={() => go(i)} aria-current={i === step ? 'step' : undefined} className="group min-h-[44px] w-full text-left">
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
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 16 * dir }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 * dir }}
                  transition={{ duration: 0.38, ease: EASE }}
                  className="p-5 sm:p-6"
                >
                  {step === 0 && (
                    <div className="space-y-5">
                      <div>
                        <h4 className="text-[20px] font-bold leading-snug">Let’s make this space yours.</h4>
                        <p className="mt-1 text-[14px] text-body">Everything here is private. Change it any time.</p>
                      </div>
                      <fieldset>
                        <legend className="text-[14px] font-medium text-ink">What would you like support with?</legend>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {FOCUS.map((f) => (
                            <Pill key={f} on={focus.includes(f)} onClick={() => toggleFocus(f)}>
                              {f}
                            </Pill>
                          ))}
                        </div>
                      </fieldset>
                      <fieldset>
                        <legend className="text-[14px] font-medium text-ink">Preferred language</legend>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {LANGS.map((l) => (
                            <Pill key={l.id} on={lang === l.id} onClick={() => setLang(l.id)}>
                              {l.label}
                            </Pill>
                          ))}
                        </div>
                      </fieldset>
                      <fieldset>
                        <legend className="text-[14px] font-medium text-ink">Choose your AI guide</legend>
                        <div className="mt-2 grid gap-2 sm:grid-cols-3">
                          {GUIDES.map((g, i) => (
                            <button
                              key={g.name}
                              type="button"
                              aria-pressed={guideIdx === i}
                              onClick={() => setGuideIdx(i)}
                              className={`flex min-h-[44px] items-center gap-2.5 rounded-xl border p-2.5 text-left transition-colors duration-200 ${
                                guideIdx === i ? 'border-teal bg-teal-tint' : 'border-line hover:border-teal'
                              }`}
                            >
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal text-[13px] font-bold text-on-teal">
                                {g.name[0]}
                              </span>
                              <span>
                                <span className="block text-[14px] font-semibold text-ink">{g.name}</span>
                                <span className="block text-[12px] text-muted">{g.tone}</span>
                              </span>
                            </button>
                          ))}
                        </div>
                      </fieldset>
                    </div>
                  )}

                  {step === 1 && (
                    <div>
                      <p className="text-[13px] font-medium text-muted">{language.hello}</p>
                      <h4 className="mt-1 text-[20px] font-bold leading-snug">How are you arriving today?</h4>
                      <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Mood">
                        {MOODS.map((m, i) => (
                          <button
                            key={m.id}
                            role="radio"
                            aria-checked={moodIdx === i}
                            onClick={() => {
                              setMoodIdx(i)
                              setReply('idle')
                            }}
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-surface px-4 text-[14px] font-medium text-ink transition-shadow duration-200"
                            style={moodIdx === i ? { boxShadow: `inset 0 0 0 2px ${m.ring}` } : undefined}
                          >
                            <span className="h-2.5 w-2.5 rounded-full" style={{ background: m.ring }} aria-hidden />
                            {m.label}
                          </button>
                        ))}
                      </div>
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.p
                          key={mood.id}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.3, ease: EASE }}
                          className="mt-4 text-[14.5px] italic text-body"
                        >
                          {mood.prompt}
                        </motion.p>
                      </AnimatePresence>
                      <label className="mt-2 block">
                        <span className="sr-only">Journal entry</span>
                        <textarea
                          value={entry}
                          onChange={(e) => {
                            setEntry(e.target.value)
                            if (reply === 'done') setReply('idle')
                          }}
                          rows={3}
                          placeholder="Start writing…"
                          className="block w-full resize-none rounded-lg border border-line bg-surface px-3 py-2 text-[16px] text-ink focus:border-teal focus:outline-none"
                        />
                      </label>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[12.5px] text-muted">
                          <Lock size={13} aria-hidden /> Only you can see this
                        </span>
                        <button
                          onClick={reflect}
                          disabled={!entry.trim() || reply === 'typing'}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-teal px-4 text-[14px] font-semibold text-teal transition-colors hover:bg-teal hover:text-on-teal disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-teal"
                        >
                          <Sparkles size={15} aria-hidden /> Reflect with {guide.name}
                        </button>
                      </div>
                      <div aria-live="polite" className="min-h-[64px]">
                        <AnimatePresence mode="wait">
                          {reply !== 'idle' && (
                            <motion.div
                              key={reply}
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.3, ease: EASE }}
                              className="mt-3 flex items-start gap-2.5 rounded-xl border border-teal-line bg-teal-tint p-3"
                            >
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal text-[12px] font-bold text-on-teal">
                                {guide.name[0]}
                              </span>
                              {reply === 'typing' ? (
                                <span className="flex items-center gap-1 pt-2" aria-label={`${guide.name} is reflecting`}>
                                  {[0, 1, 2].map((d) => (
                                    <motion.span
                                      key={d}
                                      className="h-1.5 w-1.5 rounded-full bg-teal"
                                      animate={{ opacity: [0.3, 1, 0.3] }}
                                      transition={{ duration: 1, repeat: Infinity, delay: d * 0.18 }}
                                    />
                                  ))}
                                </span>
                              ) : (
                                <p className="text-[14px] text-ink">{guide.line}</p>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div>
                      <p className="font-mono text-[10.5px] font-semibold uppercase tracking-label text-teal">Your space</p>
                      <h4 className="mt-1 text-[20px] font-bold leading-snug">A few gentle next steps.</h4>
                      <div className="mt-4 flex items-center gap-3 rounded-xl border border-line p-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal text-[14px] font-bold text-on-teal">
                          {guide.name[0]}
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold text-ink">
                            {guide.name} <span className="font-normal text-muted">· {guide.tone} guide</span>
                          </p>
                          <p className="text-[13px] text-muted">
                            Speaking {language.label} · Today you felt {mood.label.toLowerCase()}
                          </p>
                        </div>
                      </div>
                      <ul className="mt-4 space-y-2">
                        {(focus.length ? focus : (['Emotional'] as Focus[])).map((f) => (
                          <li key={f} className="flex items-start gap-2.5 rounded-lg border border-line p-3 text-[14px]">
                            <span className="mt-0.5 rounded-full bg-teal-tint px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-label text-teal">
                              {f}
                            </span>
                            <span className="text-ink">{SUGGEST[f](lang)}</span>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] text-muted">
                        <Lock size={13} aria-hidden /> {entry.trim() ? '1 private journal entry saved' : 'Your journal is private and empty for now'}
                      </p>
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
                  <button onClick={() => go(step + 1)} className="btn-primary !text-[14px]">
                    Continue <ArrowRight size={15} aria-hidden />
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      go(0)
                      setEntry('')
                      setReply('idle')
                    }}
                    className="btn-secondary !text-[14px]"
                  >
                    Start over
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </BrowserFrame>
      <p className="mt-3 font-mono text-[11px] uppercase tracking-label text-muted">
        Coded recreation of the Figma prototype · AI responses are simulated
      </p>
    </div>
  )
}
