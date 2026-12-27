import { Reveal } from '../../lib/motion'
import Fold from '../case/Fold'
import ZoomImage from '../ZoomImage'
import SwipeRow, { SWIPE_ITEM } from './SwipeRow'
import columns from '../../assets/authcare/wireframes/intake-chart-request.jpg'
import oneSide from '../../assets/authcare/wireframes/one-side-at-a-time.jpg'
import pageData from '../../assets/authcare/wireframes/page-beside-data.jpg'
import checklist from '../../assets/authcare/wireframes/checklist-gap.jpg'
import question from '../../assets/authcare/wireframes/one-question.jpg'
import smallScreens from '../../assets/authcare/wireframes/small-screens.jpg'

/*
 * Low-fidelity wireframes of the screens the original product requirements describe.
 * Pictures on white cards, the same in light and dark mode.
 */

const FRAMES = [
  {
    title: 'Intake, chart, request',
    note: 'Work comes in on the left, the request is built on the right, and the chart stays usable in the middle.',
    alt: 'Wireframe with three columns: an Intake list, the Patient chart, and a Prior auth panel with a progress line and four criteria.',
    image: columns,
  },
  {
    title: 'Room for one side at a time',
    note: 'Widen one panel and the other folds to a thin rail, so the chart never gets squeezed.',
    alt: 'Wireframe with a wide Intake panel, the Patient chart, and the Prior auth panel folded to a narrow vertical rail.',
    image: oneSide,
  },
  {
    title: 'The page beside its data',
    note: 'A fax opens next to what was read from it, so staff can check one against the other before using it.',
    alt: 'Wireframe with a scanned page on the left, one line highlighted, and the fields read from it on the right.',
    image: pageData,
  },
  {
    title: 'A checklist that finds the gap',
    note: 'Each rule shows its proof. The one that’s missing carries the button to fix it.',
    alt: 'Wireframe of the request: two criteria ticked, Recent HbA1c marked missing with a Request lab button, and Signature locked.',
    image: checklist,
  },
  {
    title: 'One question for the provider',
    note: 'The matched facts stay folded away. The provider only sees the decision that needs a person.',
    alt: 'Wireframe of a dialog: three matched facts folded into one row, a highlighted question with two choices, and a Sign button.',
    image: question,
  },
  {
    title: 'One view on small screens',
    note: 'There’s no room for three columns, so a switcher moves between them.',
    alt: 'Wireframe of three narrow screens, Chart, Intake and Request, each with a three-part switcher at the bottom.',
    image: smallScreens,
  },
]

function Row({ frames, label }: { frames: typeof FRAMES; label: string }) {
  return (
    <SwipeRow label={label} cols="sm:grid-cols-2 lg:grid-cols-3">
      {frames.map((f, i) => (
        <li key={f.title} className={SWIPE_ITEM}>
          <Reveal delay={(i % 3) * 0.06}>
            <ZoomImage src={f.image} alt={f.alt} title={f.title} width={1600} height={1000} className="w-full rounded-2xl border border-neutral-200 bg-white p-2 transition-colors hover:border-teal">
              <img src={f.image} alt={f.alt} width={1600} height={1000} loading="lazy" decoding="async" className="block h-auto w-full" />
            </ZoomImage>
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
