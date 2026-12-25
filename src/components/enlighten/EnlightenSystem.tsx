import '@fontsource/poppins/latin-400.css'
import '@fontsource/poppins/latin-600.css'
import '@fontsource/poppins/latin-700.css'
import { Siren } from 'lucide-react'
import { useState } from 'react'
import DesignSystem, { type SystemPart, type SystemSpec } from '../design-system/DesignSystem'
import { Bubble, ChatRow, MentorCard, PillButton, TraitSlider } from './kit'
import { STYLES, styleVars, type StyleName } from './tokens'

const F = STYLES.final
const POPPINS = 'Poppins, sans-serif'

const SPEC: SystemSpec = {
  prefix: 'enlighten',
  mark: (
    <span className="block text-[38px] leading-[1.1] sm:text-[42px]" style={{ fontFamily: POPPINS }}>
      Enlighten
      <span className="font-semibold" style={{ color: F.accentEnd }}>ME</span>
    </span>
  ),
  markStyle: { background: F.night, color: '#FFFFFF' },
  markNote: 'Night blue keeps the page quiet. Lavender and orchid mark the one thing to do next.',
  colors: [
    { name: 'Night', use: 'Background', hex: F.night },
    { name: 'Sheet', use: 'Panels and dialogs', hex: F.sheet },
    { name: 'Lavender', use: 'Actions, start', hex: F.accent },
    { name: 'Orchid', use: 'Actions, end', hex: F.accentEnd },
    { name: 'Indigo', use: 'Buddy’s messages', hex: F.bubble },
    { name: 'Mist', use: 'Your messages', hex: F.reply },
  ],
  type: [
    { role: 'Headings', spec: 'Poppins Regular and Semibold', sample: 'Chat with Danny', style: { fontFamily: POPPINS, fontSize: 26, lineHeight: 1.2 } },
    { role: 'Names and labels', spec: 'Poppins Semibold', sample: 'Your AI buddy', style: { fontFamily: POPPINS, fontSize: 17, fontWeight: 600 } },
    { role: 'Messages', spec: 'Inter Regular', sample: 'How are you feeling tonight?', style: { fontFamily: '"Inter Variable", sans-serif', fontSize: 15 } },
  ],
  rules: [
    { k: 'Shape', v: 'Pills for actions, soft corners for talk' },
    { k: 'Safety', v: 'Emergency is pinned in every chat' },
    { k: 'Voice', v: 'Short, warm and never clinical' },
  ],
}

const MODES = {
  label: 'Visual style',
  options: [
    ['first', 'First style'],
    ['final', 'Final style'],
  ],
} as const

export default function EnlightenSystem({ n }: { n: string }) {
  const [style, setStyle] = useState<StyleName>('final')
  const [empathy, setEmpathy] = useState(80)
  const [love, setLove] = useState(60)
  const [chat, setChat] = useState(0)
  const parts: SystemPart[] = [
    {
      name: 'Pill button',
      note: 'The main action on a page, and Emergency in every chat.',
      node: (
        <div className="flex flex-wrap gap-3">
          <PillButton>Chat Now</PillButton>
          <PillButton>
            <Siren size={16} aria-hidden /> Emergency
          </PillButton>
        </div>
      ),
    },
    {
      name: 'Message',
      note: 'Your buddy speaks from the left, and you answer from the right.',
      wide: true,
      node: (
        <div className="space-y-2.5" style={{ fontFamily: '"Inter Variable", sans-serif' }}>
          <Bubble from="buddy">Hi, it’s Danny. How are you feeling tonight?</Bubble>
          <Bubble from="me">A bit low. It was a long day.</Bubble>
        </div>
      ),
    },
    {
      name: 'Trait slider',
      note: 'Sets how the buddy talks. All five traits use it.',
      node: (
        <div className="space-y-2">
          <TraitSlider label="Empathy" value={empathy} onChange={setEmpathy} />
          <TraitSlider label="Love" value={love} onChange={setLove} />
        </div>
      ),
    },
    {
      name: 'Saved chat',
      note: 'Topic first, so people can find their place again.',
      node: (
        <div className="space-y-1">
          <ChatRow title="Issue with a bully" buddy="Danny" date="Nov 28" active={chat === 0} onClick={() => setChat(0)} />
          <ChatRow title="Medical issue" buddy="Danny" date="Nov 25" active={chat === 1} onClick={() => setChat(1)} />
        </div>
      ),
    },
    {
      name: 'Mentor card',
      note: 'A real person to talk to, with a calendar to book time.',
      node: <MentorCard name="Sample Mentor" job="Teacher" />,
    },
  ]
  return (
    <DesignSystem
      n={n}
      title="Same parts, new style"
      intro="My 2023 component sheet only covered the first style. For this case study I rebuilt the parts in code for the final one, and the Emergency screen above uses them."
      spec={SPEC}
      modes={MODES}
      mode={style}
      onMode={setStyle}
      modeNote="Switch styles to see how it scales. Only the color and font values change, and every part follows."
      stage={{ ...styleVars(style), background: 'var(--en-night)', color: '#FFFFFF', fontFamily: 'var(--en-font)' }}
      parts={parts}
    />
  )
}
