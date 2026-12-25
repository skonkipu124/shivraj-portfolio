import { useEffect, useState } from 'react'
import { COURIERS, STAGES } from '../../data/automation'
import DesignSystem, { type SystemPart, type SystemSpec } from '../design-system/DesignSystem'
import { CourierChoice, DeliveryTag, FolderTile, OrderStatus, ReceiptButton, RunButton, type RunState } from './kit'
import { NodeIcon } from './WorkflowCanvas'

const SPEC: SystemSpec = {
  prefix: 'delivery',
  mark: (
    <span className="block font-display text-[40px] font-bold leading-[1.02] tracking-tightest sm:text-[46px]">
      Save.
      <br />
      Run.
      <br />
      Bag.
    </span>
  ),
  markStyle: { background: '#BE3E1C', color: '#FFFFFF' },
  markNote: 'Staff use this between patients, so each step is one word and one button.',
  colors: [
    { name: 'Coral', use: 'Run and saved', hex: '#BE3E1C', dark: '#FF9478' },
    { name: 'Paper', use: 'Background', hex: '#FDFAF8', dark: '#0F0A09' },
    { name: 'Ink', use: 'Text', hex: '#261813', dark: '#F8EFEB' },
    { name: 'Amber', use: 'In progress', hex: '#B45309', dark: '#FBBF24' },
    { name: 'Green', use: 'Slip ready', hex: '#15803D', dark: '#4CCB7F' },
    { name: 'Rose', use: 'Needs a person', hex: '#9F1239', dark: '#FB7185' },
  ],
  type: [
    { role: 'Headings', spec: 'Plus Jakarta Sans Bold', sample: 'Run every folder at once', style: { fontFamily: '"Plus Jakarta Sans Variable", sans-serif', fontSize: 24, fontWeight: 700, letterSpacing: '-0.025em', lineHeight: 1.2 } },
    { role: 'Everything staff read', spec: 'Inter Medium, 14px', sample: 'Jordan Sample, Courier 1–2 days', style: { fontFamily: '"Inter Variable", sans-serif', fontSize: 14, fontWeight: 500 } },
    { role: 'Code', spec: 'JetBrains Mono Medium', sample: 'unit "408"', style: { fontFamily: '"JetBrains Mono Variable", monospace', fontSize: 16, fontWeight: 500 } },
  ],
  rules: [
    { k: 'Touch', v: 'Buttons at least 44px tall' },
    { k: 'Errors', v: 'Named in words and kept visible' },
    { k: 'Themes', v: 'Light and dark share one set of names' },
  ],
}

const MODES = {
  label: 'Number of couriers',
  options: [
    ['two', 'Two couriers'],
    ['three', 'Add a third'],
  ],
} as const

const [IDLE, RUNNING, DONE] = [STAGES[0].nodes[0], STAGES[0].nodes[1], STAGES[0].nodes[4]]

export default function AutomationSystem({ n }: { n: string }) {
  const [mode, setMode] = useState<'two' | 'three'>('two')
  const [open, setOpen] = useState(true)
  const [picked, setPicked] = useState<string>(COURIERS[0])
  const [run, setRun] = useState<RunState>('filing')
  useEffect(() => {
    if (run !== 'running') return
    const t = window.setTimeout(() => setRun('done'), 1600)
    return () => window.clearTimeout(t)
  }, [run])

  const couriers = mode === 'three' ? [...COURIERS, 'New courier'] : COURIERS
  const chosen = couriers.includes(picked as never) ? picked : COURIERS[0]
  const parts: SystemPart[] = [
    {
      name: 'Receipt button',
      note: 'Opens one choice: who delivers this order.',
      node: (
        <div className="flex min-h-[94px] items-center justify-end gap-2.5">
          {open && <CourierChoice couriers={couriers} label="Choose a courier" onPick={setPicked} />}
          <ReceiptButton open={open} onClick={() => setOpen(!open)} />
        </div>
      ),
    },
    {
      name: 'Folder',
      note: 'Each courier gets its own folder. Choose one on the receipt button to fill it.',
      wide: true,
      node: (
        <div className={`grid gap-2 ${couriers.length > 2 ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2'}`}>
          {couriers.map((c) => (
            <FolderTile key={c} name={c} count={c === chosen ? 1 : 0} />
          ))}
        </div>
      ),
    },
    {
      name: 'Run button',
      note: 'Ready, working and finished. It can’t be pressed twice.',
      node: <RunButton state={run} onClick={() => setRun(run === 'done' ? 'filing' : 'running')} />,
    },
    {
      name: 'Order status',
      note: 'Four states, each named in words.',
      node: (
        <div className="grid justify-items-start gap-2">
          <OrderStatus state="open" />
          <OrderStatus state="saved" courier={chosen} />
          <OrderStatus state="ready" />
          <OrderStatus state="failed" />
          <DeliveryTag />
        </div>
      ),
    },
    {
      name: 'Workflow step',
      note: 'Waiting, running and done. All 12 steps on the canvas use it.',
      node: (
        <div className="flex justify-around rounded-xl bg-[#17181D] px-4 py-6">
          <NodeIcon node={IDLE} active={false} status="idle" />
          <NodeIcon node={RUNNING} active={false} status="running" />
          <NodeIcon node={DONE} active={false} status="done" />
        </div>
      ),
    },
  ]
  return (
    <DesignSystem
      n={n}
      title="A small kit, ready for the next courier"
      intro="Staff only see a button, a menu, folders and a status. I turned those into a set of parts for this case study, and the demos on this page are built from them."
      spec={SPEC}
      modes={MODES}
      mode={mode}
      onMode={setMode}
      modeNote="Add a third courier to see it grow. It’s one more name in a list, and the menu and folders follow."
      stage={{ background: 'rgb(var(--c-well))' }}
      parts={parts}
    />
  )
}
