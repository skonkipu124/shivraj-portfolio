import { Send } from 'lucide-react'
import { useState } from 'react'
import DesignSystem, { type SystemPart, type SystemSpec } from '../design-system/DesignSystem'
import { Area, Btn, Criterion, PatientRow, SearchBox, Segmented, SourceChip, Status } from './kit'
import { TINTS, type TintName } from './tokens'

const INTER = '"Inter Variable", sans-serif'

const SPEC: SystemSpec = {
  prefix: 'authcare',
  mark: <span className="text-[44px] font-bold leading-none tracking-tight sm:text-[52px]">AuthCare</span>,
  markStyle: { background: '#282A2E', color: '#FFFFFF' },
  markNote: 'Every color has one job. Staff learn what orange means once, and it means the same thing on every screen.',
  colors: [
    { name: 'Charcoal', use: 'Text and headers', hex: '#282A2E' },
    { name: 'Deep blue', use: 'Actions, ready', hex: '#154665' },
    { name: 'Green', use: 'Done', hex: '#23967F' },
    { name: 'Orange', use: 'Needs work', hex: '#F5853F' },
    { name: 'Red', use: 'Urgent only', hex: '#C62828' },
    { name: 'Cream', use: 'Guide, avatars', hex: '#F3F0E3' },
  ],
  type: [
    { role: 'Page title', spec: 'Inter Semibold, 20px', sample: 'Prior authorization', style: { fontFamily: INTER, fontSize: 20, fontWeight: 600 } },
    { role: 'Body', spec: 'Inter Regular, 14px', sample: 'Most recent result is 177 days old.', style: { fontFamily: INTER, fontSize: 14 } },
    { role: 'Closed panel name', spec: 'Barlow Semi Condensed, 800', sample: 'FAXES', style: { fontFamily: '"Barlow Semi Condensed", sans-serif', fontSize: 28, fontWeight: 800, letterSpacing: '0.03em', lineHeight: 1.1 } },
  ],
  rules: [
    { k: 'Contrast', v: 'Text is 4.5:1 or higher' },
    { k: 'Touch', v: 'Buttons at least 40px tall' },
    { k: 'Status', v: 'Color always comes with words' },
  ],
}

const MODES = {
  label: 'Work area',
  options: [
    ['patients', 'Patients'],
    ['faxes', 'Faxes'],
    ['auth', 'Prior authorization'],
  ],
} as const

export default function AuthcareSystem({ n }: { n: string }) {
  const [area, setArea] = useState<TintName>('auth')
  const [drug, setDrug] = useState(0)
  const tint = TINTS[area]
  const parts: SystemPart[] = [
    {
      name: 'Button',
      note: 'One main action at a time. Used 75 times in the app.',
      node: (
        <div className="flex flex-wrap gap-2">
          <Btn kind="primary" icon={Send}>Request lab</Btn>
          <Btn>Enter result</Btn>
          <Btn kind="danger">Remove</Btn>
          <Btn disabled>Submit to payer</Btn>
        </div>
      ),
    },
    {
      name: 'Patient row',
      note: 'The bar shows the level of work, and the words name the next step.',
      wide: true,
      node: (
        <>
          <PatientRow name="Marcus Chen" detail="Type 2 diabetes" level="bad" status="Information requested" next="Respond to payer today" />
          <PatientRow name="Maya Alvarez" detail="Type 2 diabetes" level="gap" status="Documentation needed" next="Missing: Recent HbA1c" />
        </>
      ),
    },
    {
      name: 'Status',
      note: 'Five levels, most pressing first. Used 16 times.',
      node: (
        <div className="grid gap-1.5">
          <Status level="bad">Urgent</Status>
          <Status level="info">Ready to submit</Status>
          <Status level="gap">Needs work</Status>
          <Status level="plain">Waiting</Status>
          <Status level="ok">Complete</Status>
        </div>
      ),
    },
    {
      name: 'Criterion',
      note: 'One insurer rule, with an icon and a word for each state.',
      node: (
        <>
          <Criterion state="met">Step therapy</Criterion>
          <Criterion state="missing">Recent HbA1c</Criterion>
          <Criterion state="locked">Provider attestation</Criterion>
        </>
      ),
    },
    {
      name: 'Switch, search and source',
      note: 'Move between requests, find a record, or open the proof behind a fact.',
      node: (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
          <Segmented label="Request" options={[['Mounjaro', 'Docs needed'], ['Tretinoin', 'Approved']]} value={drug} onChange={setDrug} />
          <SearchBox label="Search patients" />
          <SourceChip>HbA1c 8.4%, Jun 14, 2026</SourceChip>
        </div>
      ),
    },
  ]
  return (
    <Area tint={tint}>
      <DesignSystem
        n={n}
        title="One set of parts, three work areas"
        intro="AuthCare runs on a small design system. The colors live in one file, and shared controls read them from whichever area they sit in, so a new screen starts with parts that already work."
        spec={SPEC}
        modes={MODES}
        mode={area}
        onMode={setArea}
        modeNote="These are the app’s own controls. Change the area, and the same parts pick up its colors."
        stage={{ background: tint.panel, color: tint.text, fontFamily: INTER }}
        parts={parts}
      />
    </Area>
  )
}
