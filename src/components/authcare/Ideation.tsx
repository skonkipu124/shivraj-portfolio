import { Check, X } from 'lucide-react'
import { IDEAS, type Idea } from '../../data/authcare'
import { Reveal } from '../../lib/motion'
import Fold from '../case/Fold'
import ZoomImage from '../ZoomImage'
import SwipeRow, { SWIPE_ITEM } from './SwipeRow'

/** Design questions, each answered by comparing real screens. The first shows its options; the others show the choice and fold the rest. */
export default function Ideation() {
  return (
    <ol className="space-y-12">
      {IDEAS.map((q, n) => {
        const chosen = q.options.find((o) => o.chosen)
        const options = (
          <SwipeRow label={q.question} cols={q.options.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-4'}>
            {q.options.map((o, i) => (
              <li key={o.name} className={`${SWIPE_ITEM} ${o.chosen ? 'max-sm:order-first' : ''}`}>
                <Reveal delay={i * 0.06}>
                  <Option o={o} size={q.size} />
                </Reveal>
              </li>
            ))}
          </SwipeRow>
        )
        return (
          <li key={q.question}>
            <Reveal className="mb-5 max-w-[720px]">
              <h4 className="text-[19px] font-bold leading-tight sm:text-[20px]">{q.question}</h4>
              <p className="mt-2 text-[15.5px]">{q.answer}</p>
              {n > 0 && chosen && (
                <p className="mt-2 text-[15.5px]">
                  <span className="font-semibold text-teal">I chose: {chosen.name}.</span> {chosen.note}
                </p>
              )}
            </Reveal>
            {n === 0 ? options : <Fold label={`Compare all ${q.options.length} options`}>{options}</Fold>}
          </li>
        )
      })}
    </ol>
  )
}

function Option({ o, size }: { o: Idea['options'][number]; size: Idea['size'] }) {
  const Icon = o.chosen ? Check : X
  return (
    <>
      <ZoomImage
        src={o.image}
        alt={o.alt}
        title={o.name}
        {...size}
        className={`w-full overflow-hidden rounded-2xl border transition-colors hover:border-teal ${o.chosen ? 'border-teal ring-1 ring-teal' : 'border-line'}`}
      >
        <img src={o.image} alt={o.alt} {...size} loading="lazy" decoding="async" className="block h-auto w-full" />
      </ZoomImage>
      <div className="mt-3">
        <h5 className="text-[17px] font-semibold">{o.name}</h5>
        <span className={`inline-flex items-center gap-1 text-[13.5px] font-semibold ${o.chosen ? 'text-teal' : 'text-muted'}`}>
          <Icon size={14} aria-hidden /> {o.chosen ? 'Chosen' : 'Not chosen'}
        </span>
      </div>
      <p className="mt-0.5 text-[15px]">{o.note}</p>
    </>
  )
}
