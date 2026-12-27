import { AnimatePresence, m } from 'framer-motion'
import { HeartPulse, MapPin, MessageSquareHeart, Phone, ShieldCheck, Siren, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { EASE } from '../../lib/motion'
import BrowserFrame from '../BrowserFrame'
import danny from '../../assets/enlighten-me/danny.webp'

/* Style 2 tokens from the EnlightenME style guide. */
const NAVY = '#0E1322'
const PANEL = '#161C2E'
const GRAD = 'linear-gradient(90deg,#C4A5FF,#F0A6CA)'

const OPTIONS = [
  { id: 'crisis', icon: Phone, title: 'I’m having thoughts of suicide or self-harm', action: 'Call or text 988', note: 'Suicide & Crisis Lifeline' },
  { id: 'medical', icon: HeartPulse, title: 'Chest pain, trouble breathing, or another medical emergency', action: 'Call 911', note: 'Emergency services' },
  { id: 'trusted', icon: MessageSquareHeart, title: 'I want someone I trust with me', action: 'Message Maya', note: 'Your trusted contact' },
] as const

type Msg = { from: 'me' | 'buddy'; text: string }

const START: Msg[] = [
  { from: 'buddy', text: 'Hi, it’s Danny. How are you feeling tonight?' },
  { from: 'me', text: 'not good. my chest feels really tight and i can’t catch my breath' },
  { from: 'buddy', text: 'I’m worried about you. This could need urgent help. Tap Emergency and I’ll stay right here with you.' },
]

/**
 * Proposed Emergency flow, designed for this case study in the EnlightenME Style 2 system.
 * Nothing is dialed: the call actions explain what the live product would do.
 */
export default function EmergencyScreen() {
  const [open, setOpen] = useState(false)
  const [picked, setPicked] = useState<string | null>(null)
  const [shareLoc, setShareLoc] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>(START)
  const headRef = useRef<HTMLHeadingElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)
  const used = useRef(false)

  useEffect(() => {
    // back to the Emergency button on closing, once the chat behind can be reached again
    if (open) headRef.current?.focus()
    else if (used.current) btnRef.current?.focus()
    used.current = open
  }, [open])

  const close = (safe: boolean) => {
    setOpen(false)
    setPicked(null)
    if (safe) setMsgs((m) => [...m, { from: 'buddy', text: 'I’m really glad you’re safe. I’m here whenever you want to talk.' }])
  }

  const chosen = OPTIONS.find((o) => o.id === picked)

  return (
    <BrowserFrame title="EnlightenME · Chat with Danny" badge="Sample data">
      <div className="relative overflow-hidden text-white" style={{ background: NAVY }}>
        <div inert={open} className={`grid transition-[min-height] duration-300 sm:grid-cols-[minmax(0,1fr)_180px] ${open ? 'min-h-[760px] sm:min-h-[clamp(440px,calc(var(--fit)-38px),600px)]' : 'min-h-[440px] short:!min-h-[425px]'}`}>
          {/* Chat */}
          <div className="flex flex-col p-4 sm:p-5">
            <p className="text-[12px] text-white/50">Issue with breathing · Today</p>
            <div className="mt-3 flex-1 space-y-2.5" aria-live="polite">
              {msgs.map((msg, i) => (
                <m.p
                  key={i}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className={`w-fit max-w-[85%] rounded-xl px-3 py-2 text-[13.5px] leading-snug ${msg.from === 'me' ? 'ml-auto bg-white text-[#0E1322]' : 'bg-[#4F46E5]'}`}
                >
                  {msg.text}
                </m.p>
              ))}
            </div>
            <div className="mt-4 flex h-11 items-center rounded-full bg-white/10 px-4 text-[13px] text-white/60">Reply…</div>
          </div>
          {/* Buddy column with pinned Emergency */}
          <div className="order-first flex flex-row flex-wrap items-center justify-between gap-3 border-b border-white/10 p-4 sm:order-none sm:flex-col sm:justify-start sm:border-b-0 sm:border-l" style={{ background: PANEL }}>
            <button
              ref={btnRef}
              onClick={() => setOpen(true)}
              className="relative inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-[14px] font-bold text-[#2A1240] sm:w-full sm:justify-center"
              style={{ background: GRAD }}
            >
              <span className="absolute inset-0 animate-ping rounded-full opacity-30 motion-reduce:hidden" style={{ background: GRAD }} aria-hidden />
              <Siren size={16} aria-hidden /> Emergency
            </button>
            <div className="flex items-center gap-3 sm:mt-4 sm:flex-col sm:gap-2 sm:text-center">
              <img src={danny} loading="lazy" alt="Danny, a friendly 3D character with orange hair" className="h-20 w-auto shrink-0 sm:h-[210px]" />
              <div>
                <p className="font-display text-[17px] font-bold text-white">Danny</p>
                <p className="text-[11.5px] text-white/50">your AI buddy</p>
              </div>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <m.div
              className="absolute inset-0 z-10 flex items-end justify-center bg-black/60 p-3 short:!p-2 sm:items-center sm:p-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onKeyDown={(e) => e.key === 'Escape' && close(false)}
            >
              <m.div
                role="dialog"
                aria-labelledby="em-title"
                className="max-h-full w-full max-w-[520px] overflow-y-auto rounded-2xl border border-white/10 p-5 short:!px-5 short:!py-3"
                style={{ background: PANEL }}
                initial={{ y: 24, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 24, opacity: 0 }}
                transition={{ duration: 0.3, ease: EASE }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 id="em-title" ref={headRef} tabIndex={-1} className="font-display text-[19px] font-bold leading-tight text-white outline-none">
                      You’re not alone. Let’s get you help now.
                    </h4>
                    <p className="mt-1 text-[13px] text-white/60">Pick what fits best. Danny will stay right here.</p>
                  </div>
                  <button onClick={() => close(false)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white/60 hover:bg-white/10" aria-label="Close">
                    <X size={18} aria-hidden />
                  </button>
                </div>

                <div className="mt-4 space-y-2 short:!mt-2 short:!space-y-1.5">
                  {OPTIONS.map((o) => (
                    <button
                      key={o.id}
                      onClick={() => setPicked(o.id)}
                      aria-pressed={picked === o.id}
                      className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl border p-3 text-left short:!py-1.5 transition ${picked === o.id ? 'border-[#F0A6CA] bg-white/10' : 'border-white/10 hover:bg-white/5'}`}
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#F0A6CA]">
                        <o.icon size={17} aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13.5px] font-semibold leading-snug">{o.title}</span>
                        <span className="block text-[12px] text-white/55">
                          {o.action} · {o.note}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>

                <label className="mt-3 flex short:!mt-1.5 min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-white/10 px-3 text-[13px]">
                  <MapPin size={16} className="text-white/60" aria-hidden />
                  <span className="flex-1">Share my location with responders</span>
                  <input type="checkbox" checked={shareLoc} onChange={(e) => setShareLoc(e.target.checked)} className="h-4 w-4 accent-[#C4A5FF]" />
                </label>

                <AnimatePresence>
                  {chosen && (
                    <m.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-3 flex gap-2 overflow-hidden rounded-xl bg-white/5 p-3 short:!mt-1.5 short:!py-2 text-[12.5px] text-white/75"
                    >
                      <ShieldCheck size={15} className="mt-[1px] shrink-0 text-[#C4A5FF]" aria-hidden />
                      In the live product this would {chosen.action.toLowerCase()}
                      {shareLoc ? ' and share your location' : ''}. This is a portfolio demo, so nothing is sent.
                    </m.p>
                  )}
                </AnimatePresence>

                <button onClick={() => close(true)} className="mt-4 min-h-[44px] w-full short:!mt-2 rounded-full border border-white/20 text-[14px] font-semibold hover:bg-white/10">
                  I’m safe now, back to chat
                </button>
              </m.div>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </BrowserFrame>
  )
}
