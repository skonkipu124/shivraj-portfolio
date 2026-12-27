import type { ReactNode } from 'react'
import { Reveal } from '../../lib/motion'
import Fold from '../case/Fold'
import SwipeRow, { SWIPE_ITEM } from './SwipeRow'

/*
 * Low-fidelity wireframes of the screens the original product requirements describe.
 * Drawn on a 400 x 250 grid. Always white paper with gray lines, in light and dark
 * mode (.wire-paper in index.css). The part each frame is about gets a darker outline and a gray fill.
 */

const Box = ({ x, y, w, h, r = 3, on, fill = 'fill-surface', dash }: { x: number; y: number; w: number; h: number; r?: number; on?: boolean; fill?: string; dash?: boolean }) => (
  <rect x={x} y={y} width={w} height={h} rx={r} className={`${on ? 'fill-teal-tint stroke-teal' : `${fill} stroke-muted`}`} strokeWidth={on ? 1.5 : 1} strokeDasharray={dash ? '4 3' : undefined} />
)

/** Stand-in for lines of text. */
const Lines = ({ x, y, widths }: { x: number; y: number; widths: number[] }) => (
  <>
    {widths.map((w, i) => (
      <rect key={i} x={x} y={y + i * 9} width={w} height={4} rx={2} className="fill-muted" opacity={0.35} />
    ))}
  </>
)

const T = ({ x, y, children, on, mid, size = 11, rotate }: { x: number; y: number; children: ReactNode; on?: boolean; mid?: boolean; size?: number; rotate?: number }) => (
  <text x={x} y={y} fontSize={size} fontWeight={600} textAnchor={mid ? 'middle' : 'start'} transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined} className={on ? 'fill-teal' : 'fill-ink'}>
    {children}
  </text>
)

const Tick = ({ x, y }: { x: number; y: number }) => (
  <>
    <circle cx={x} cy={y} r={7} className="fill-surface stroke-muted" />
    <path d={`M${x - 3} ${y}l2.2 2.4 4-4.6`} fill="none" className="stroke-ink" strokeWidth={1.4} />
  </>
)

const Stepper = ({ x, y, gap, at }: { x: number; y: number; gap: number; at: number }) => (
  <>
    <line x1={x} x2={x + gap * 4} y1={y} y2={y} className="stroke-muted" />
    {[0, 1, 2, 3, 4].map((i) => (
      <circle key={i} cx={x + i * gap} cy={y} r={4.5} className={i === at ? 'fill-teal stroke-teal' : i < at ? 'fill-muted stroke-muted' : 'fill-surface stroke-muted'} />
    ))}
  </>
)

const Frame = ({ children }: { children?: ReactNode }) => (
  <>
    <Box x={8} y={8} w={384} h={234} r={6} />
    <line x1={8} x2={392} y1={30} y2={30} className="stroke-muted" />
    <rect x={15} y={14} width={10} height={10} rx={2} className="fill-muted" />
    <Lines x={31} y={17} widths={[44]} />
    <Box x={336} y={13} w={48} h={12} r={6} fill="fill-subtle" />
    {children}
  </>
)

const Chart = ({ x, w }: { x: number; w: number }) => (
  <>
    <T x={x} y={48}>Patient chart</T>
    <Lines x={x} y={58} widths={[w * 0.7, w * 0.5]} />
    {[0, 1, 2].map((i) => (
      <Box key={i} x={x + i * (w / 3)} y={84} w={w / 3 - 5} h={16} fill="fill-subtle" />
    ))}
    <Box x={x} y={110} w={w - 5} h={60} />
    <Lines x={x + 8} y={120} widths={[w * 0.6, w * 0.75, w * 0.45, w * 0.66]} />
    <Box x={x} y={180} w={w - 5} h={48} />
    <Lines x={x + 8} y={190} widths={[w * 0.5, w * 0.7, w * 0.4]} />
  </>
)

const Queue = ({ w }: { w: number }) => (
  <>
    <T x={18} y={48}>Intake</T>
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <Box x={18} y={58 + i * 44} w={w - 20} h={37} />
        <rect x={24} y={66 + i * 44} width={12} height={14} rx={1.5} className="fill-muted" opacity={0.5} />
        <Lines x={42} y={67 + i * 44} widths={[w - 62, (w - 62) * 0.6]} />
      </g>
    ))}
  </>
)

const FRAMES: { title: string; note: string; alt: string; draw: ReactNode }[] = [
  {
    title: 'Intake, chart, request',
    note: 'Work comes in on the left, the request is built on the right, and the chart stays usable in the middle.',
    alt: 'Wireframe with three columns: an Intake list, the Patient chart, and a Prior auth panel with a progress line and four criteria.',
    draw: (
      <Frame>
        <Box x={8} y={30} w={122} h={212} on r={0} />
        <Queue w={122} />
        <Chart x={140} w={128} />
        <Box x={270} y={30} w={122} h={212} on r={0} />
        <T x={280} y={48}>Prior auth</T>
        <Stepper x={286} y={66} gap={22} at={1} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <Box x={280} y={82 + i * 31} w={102} h={25} />
            <circle cx={292} cy={94.5 + i * 31} r={5} className="fill-surface stroke-muted" />
            <Lines x={303} y={92 + i * 31} widths={[66 - i * 7]} />
          </g>
        ))}
        <Box x={280} y={212} w={102} h={20} fill="fill-subtle" />
        <T x={331} y={226} mid>Submit</T>
      </Frame>
    ),
  },
  {
    title: 'Room for one side at a time',
    note: 'Widen one panel and the other folds to a thin rail, so the chart never gets squeezed.',
    alt: 'Wireframe with a wide Intake panel, the Patient chart, and the Prior auth panel folded to a narrow vertical rail.',
    draw: (
      <Frame>
        <Queue w={158} />
        <line x1={166} x2={166} y1={30} y2={242} className="stroke-muted" />
        <Chart x={178} w={178} />
        <Box x={362} y={30} w={30} h={212} on r={0} />
        <circle cx={377} cy={50} r={8} fill="none" className="stroke-line-strong" strokeWidth={2.5} />
        <circle cx={377} cy={50} r={8} fill="none" className="stroke-teal" strokeWidth={2.5} strokeDasharray="25 26" transform="rotate(-90 377 50)" />
        <T x={373} y={74} on rotate={90}>Prior auth</T>
        <path d="M156 136h20m-5-5l5 5-5 5" fill="none" className="stroke-teal" strokeWidth={2} />
      </Frame>
    ),
  },
  {
    title: 'The page beside its data',
    note: 'A fax opens next to what was read from it, so staff can check one against the other before using it.',
    alt: 'Wireframe with a scanned page on the left, one line highlighted, and the fields read from it on the right.',
    draw: (
      <Frame>
        <Box x={20} y={42} w={168} h={188} fill="fill-subtle" />
        <Box x={42} y={52} w={124} h={168} r={1} />
        <Lines x={54} y={64} widths={[60, 84, 98]} />
        <Lines x={54} y={102} widths={[96, 80]} />
        <Box x={50} y={126} w={108} h={20} on />
        <T x={57} y={140} on>HbA1c 8.1%</T>
        <Lines x={54} y={158} widths={[92, 98, 70, 84]} />
        {['Patient', 'Birth date', 'Result'].map((l, i) => (
          <g key={l}>
            <T x={204} y={54 + i * 44}>{l}</T>
            <Box x={204} y={60 + i * 44} w={174} h={22} on={i === 2} />
            <Lines x={212} y={69 + i * 44} widths={[[84, 62, 48][i]]} />
          </g>
        ))}
        <path d="M160 136h18v23h22" fill="none" className="stroke-teal" strokeDasharray="4 3" />
        <Box x={204} y={204} w={70} h={24} />
        <T x={239} y={220} mid>Verify</T>
        <Box x={282} y={204} w={96} h={24} on />
        <T x={330} y={220} mid on>Use as proof</T>
      </Frame>
    ),
  },
  {
    title: 'A checklist that finds the gap',
    note: 'Each rule shows its proof. The one that’s missing carries the button to fix it.',
    alt: 'Wireframe of the request: two criteria ticked, Recent HbA1c marked missing with a Request lab button, and Signature locked.',
    draw: (
      <Frame>
        <T x={24} y={50}>Prior auth request</T>
        <Stepper x={210} y={46} gap={40} at={1} />
        {['Diagnosis', 'Tried metformin first'].map((l, i) => (
          <g key={l}>
            <Box x={24} y={64 + i * 36} w={352} h={29} />
            <Tick x={40} y={78.5 + i * 36} />
            <T x={56} y={82.5 + i * 36}>{l}</T>
            <Box x={288} y={71 + i * 36} w={78} h={15} r={7.5} fill="fill-subtle" />
            <T x={327} y={82 + i * 36} mid size={9.5}>Source</T>
          </g>
        ))}
        <Box x={24} y={136} w={352} h={52} on />
        <T x={37.5} y={157} on size={15}>!</T>
        <T x={56} y={156} on>Recent HbA1c: missing</T>
        <Lines x={56} y={166} widths={[130]} />
        <rect x={272} y={150} width={94} height={24} rx={3} className="fill-teal" />
        <text x={319} y={166} fontSize={11} fontWeight={600} textAnchor="middle" className="fill-surface">Request lab</text>
        <Box x={24} y={195} w={352} h={29} dash />
        <rect x={35} y={208} width={10} height={8} rx={1.5} className="fill-muted" />
        <path d="M37 208v-3a3 3 0 0 1 6 0v3" fill="none" className="stroke-muted" strokeWidth={1.5} />
        <T x={56} y={213.5}>Provider signature: locked</T>
      </Frame>
    ),
  },
  {
    title: 'One question for the provider',
    note: 'The matched facts stay folded away. The provider only sees the decision that needs a person.',
    alt: 'Wireframe of a dialog: three matched facts folded into one row, a highlighted question with two choices, and a Sign button.',
    draw: (
      <Frame>
        <Lines x={24} y={46} widths={[60, 44]} />
        <Lines x={330} y={46} widths={[44, 36]} />
        <Box x={92} y={42} w={216} h={190} r={6} />
        <T x={106} y={62}>Review and sign</T>
        <Box x={106} y={72} w={188} h={26} fill="fill-subtle" />
        <T x={116} y={89}>3 facts matched</T>
        <path d="M276 82l5 5 5-5" fill="none" className="stroke-ink" strokeWidth={1.4} />
        <Box x={106} y={106} w={188} h={80} on />
        <T x={116} y={124} on>Why this drug?</T>
        {[0, 1].map((i) => (
          <g key={i}>
            <circle cx={122} cy={142 + i * 22} r={5.5} className="fill-surface stroke-teal" />
            {i === 0 && <circle cx={122} cy={142} r={2.8} className="fill-teal" />}
            <Lines x={134} y={140 + i * 22} widths={[128 - i * 34]} />
          </g>
        ))}
        <rect x={214} y={196} width={80} height={25} rx={3} className="fill-teal" />
        <text x={254} y={212.5} fontSize={11} fontWeight={600} textAnchor="middle" className="fill-surface">Sign</text>
      </Frame>
    ),
  },
  {
    title: 'One view on small screens',
    note: 'There’s no room for three columns, so a switcher moves between them.',
    alt: 'Wireframe of three narrow screens, Chart, Intake and Request, each with a three-part switcher at the bottom.',
    draw: ['Chart', 'Intake', 'Request'].map((l, i) => {
      const x = 22 + i * 124
      return (
        <g key={l}>
          <Box x={x} y={10} w={108} h={230} r={10} />
          <T x={x + 12} y={32}>{l}</T>
          {i === 0 && <><Lines x={x + 12} y={44} widths={[70, 50]} /><Box x={x + 12} y={70} w={84} h={56} /><Lines x={x + 20} y={82} widths={[60, 48, 64]} /><Box x={x + 12} y={134} w={84} h={56} /><Lines x={x + 20} y={146} widths={[52, 64, 40]} /></>}
          {i === 1 && [0, 1, 2, 3].map((n) => <g key={n}><Box x={x + 12} y={44 + n * 38} w={84} h={31} /><rect x={x + 18} y={52 + n * 38} width={11} height={14} rx={1.5} className="fill-muted" opacity={0.5} /><Lines x={x + 36} y={54 + n * 38} widths={[52, 34]} /></g>)}
          {i === 2 && <><Stepper x={x + 18} y={50} gap={18} at={1} />{[0, 1, 2, 3].map((n) => <g key={n}><Box x={x + 12} y={66 + n * 32} w={84} h={26} /><circle cx={x + 24} cy={79 + n * 32} r={5} className="fill-surface stroke-muted" /><Lines x={x + 36} y={77 + n * 32} widths={[48 - n * 6]} /></g>)}</>}
          <line x1={x} x2={x + 108} y1={204} y2={204} className="stroke-muted" />
          {[0, 1, 2].map((n) => <Box key={n} x={x + 9 + n * 31} y={211} w={28} h={18} r={9} on={n === i} fill="fill-subtle" />)}
        </g>
      )
    }),
  },
]

function Row({ frames, label }: { frames: typeof FRAMES; label: string }) {
  return (
    <SwipeRow label={label} cols="sm:grid-cols-2 lg:grid-cols-3">
      {frames.map((f, i) => (
        <li key={f.title} className={SWIPE_ITEM}>
          <Reveal delay={(i % 3) * 0.06}>
            <div className="wire-paper rounded-2xl border border-line bg-surface p-2">
              <svg viewBox="0 0 400 250" role="img" aria-label={f.alt} className="block h-auto w-full font-sans">
                {f.draw}
              </svg>
            </div>
            <h4 className="mt-3 text-[17px] font-semibold">{f.title}</h4>
            <p className="mt-0.5 text-[15px]">{f.note}</p>
          </Reveal>
        </li>
      ))}
    </SwipeRow>
  )
}

/** The three that set the layout, then the rest on request. */
export default function Wireframes() {
  return (
    <>
      <Row label="Wireframes" frames={FRAMES.slice(0, 3)} />
      <Fold label="See three more wireframes" className="mt-6">
        <Row label="More wireframes" frames={FRAMES.slice(3)} />
      </Fold>
    </>
  )
}
