import { Check, X } from 'lucide-react'
import { IDEAS, type Idea } from '../../data/authcare'
import { Reveal } from '../../lib/motion'

/** Design questions, each answered by comparing real screens. The chosen option is outlined. */
export default function Ideation() {
  return (
    <ol className="space-y-14">
      {IDEAS.map((q) => (
        <li key={q.question}>
          <Reveal className="mb-5 max-w-[720px]">
            <h4 className="text-[19px] font-bold leading-tight sm:text-[20px]">{q.question}</h4>
            <p className="mt-2 text-[15.5px]">{q.answer}</p>
          </Reveal>
          <ul className={`grid gap-x-5 gap-y-8 ${q.options.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
            {q.options.map((o, i) => (
              <li key={o.name}>
                <Reveal delay={(i % 2) * 0.06}>
                  <Option o={o} size={q.size} />
                </Reveal>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}

function Option({ o, size }: { o: Idea['options'][number]; size: Idea['size'] }) {
  const Icon = o.chosen ? Check : X
  return (
    <>
      <a
        href={o.image}
        target="_blank"
        rel="noreferrer"
        aria-label={`Open full size: ${o.name}`}
        className={`block overflow-hidden rounded-2xl border transition-colors hover:border-teal ${o.chosen ? 'border-teal ring-1 ring-teal' : 'border-line'}`}
      >
        <img src={o.image} alt={o.alt} {...size} loading="lazy" decoding="async" className="block h-auto w-full" />
      </a>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
        <h5 className="text-[17px] font-semibold">{o.name}</h5>
        <span className={`inline-flex items-center gap-1 text-[13.5px] font-semibold ${o.chosen ? 'text-teal' : 'text-muted'}`}>
          <Icon size={14} aria-hidden /> {o.chosen ? 'Chosen' : 'Not chosen'}
        </span>
      </div>
      <p className="mt-0.5 text-[15px]">{o.note}</p>
    </>
  )
}
