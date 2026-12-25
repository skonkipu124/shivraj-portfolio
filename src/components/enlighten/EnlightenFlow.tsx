import { ArrowDown, ArrowRight, HeartHandshake, Home, MessageCircleHeart, Siren, UserRoundCog } from 'lucide-react'
import type { ReactNode } from 'react'
import { Reveal } from '../../lib/motion'

function Node({ icon, step, title, items, tone = 'base' }: { icon: ReactNode; step: string; title: string; items: string[]; tone?: 'base' | 'danger' }) {
  const danger = tone === 'danger'
  return (
    <div className={`h-full rounded-xl border p-4 ${danger ? 'glass-danger border-danger-line bg-danger-tint/60' : 'glass-inner border-line bg-surface'}`}>
      <div className="flex items-center gap-2.5">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${danger ? 'border-danger-line bg-surface text-danger' : 'border-teal-line bg-teal-tint text-teal'}`}>
          {icon}
        </span>
        <div>
          <p className={`font-mono text-[10.5px] uppercase tracking-label ${danger ? 'text-danger' : 'text-teal'}`}>{step}</p>
          <p className="font-semibold leading-tight text-ink">{title}</p>
        </div>
      </div>
      <ul className="mt-3 space-y-1.5">
        {items.map((i) => (
          <li key={i} className="flex gap-2 text-[14px] text-body">
            <span className={`mt-[8px] h-1 w-1 shrink-0 rounded-full ${danger ? 'bg-danger' : 'bg-teal'}`} aria-hidden />
            {i}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Arrow() {
  return (
    <div className="flex items-center justify-center py-1 text-muted lg:px-1 lg:py-0" aria-hidden>
      <ArrowDown size={18} className="lg:hidden" />
      <ArrowRight size={18} className="hidden lg:block" />
    </div>
  )
}

/** The EnlightenME user flow: the main path, plus the two ways out of a chat. */
export default function EnlightenFlow() {
  return (
    <Reveal className="glass rounded-2xl border border-line bg-subtle/60 p-5 short:!p-4 sm:p-6">
      <p className="label text-ink">User flow</p>
      <p className="mt-1 text-[14px] text-muted">How someone moves through EnlightenME, from first visit to human help.</p>
      <div className="mt-5 grid items-stretch short:!mt-3 gap-0 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
        <Node icon={<Home size={17} aria-hidden />} step="Start" title="Homepage" items={['One question: “Do you want to discover your true self?”', 'One action: Chat Now']} />
        <Arrow />
        <Node icon={<UserRoundCog size={17} aria-hidden />} step="First visit" title="Build your AI buddy" items={['Pick one of six avatars', 'Tune five personality traits', 'Give your buddy a name']} />
        <Arrow />
        <Node icon={<MessageCircleHeart size={17} aria-hidden />} step="Every visit" title="Chat with your buddy" items={['Buddy stays on screen beside the chat', 'Past chats saved by topic and date', 'Returning users land here directly']} />
      </div>
      <div className="mt-2 flex items-center justify-center gap-2 py-1 text-[12.5px] text-muted lg:justify-end lg:pr-[14%]">
        <ArrowDown size={16} aria-hidden /> From any chat
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <Node
          tone="danger"
          icon={<Siren size={17} aria-hidden />}
          step="When it’s serious"
          title="Emergency"
          items={['Pinned in every chat, never in a menu', 'Routes to a crisis line (988) or emergency services (911)', '“I’m safe now” returns to the same chat']}
        />
        <Node
          icon={<HeartHandshake size={17} aria-hidden />}
          step="When you want people"
          title="Community"
          items={['Book time with a mentor', 'Read stories from peers', 'Back to your buddy any time']}
        />
      </div>
    </Reveal>
  )
}
