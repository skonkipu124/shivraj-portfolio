import { Reveal } from '../lib/motion'

/** Full-bleed KPI band: white surface (or tinted glass on case studies), hairline rules top and bottom. */
export default function ProofStrip({ items, glass = false }: { items: { value: string; label: string }[]; glass?: boolean }) {
  if (glass) {
    return (
      <Reveal className="glass border-y border-line">
        <div className="page">
          <div className="overflow-hidden">
            <dl className="-mb-px -mr-px grid grid-cols-2 lg:grid-cols-4">
              {items.map((m) => (
                <div key={m.value} className="flex flex-col-reverse justify-end border-b border-r border-line px-4 py-6 sm:px-6 lg:text-center">
                  <dt className="mt-1 font-mono text-[12px] font-medium uppercase leading-snug tracking-label text-muted [text-wrap:balance]">{m.label}</dt>
                  <dd className="font-display text-[24px] font-bold tracking-tightest text-ink sm:text-[28px]">{m.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Reveal>
    )
  }
  return (
    <Reveal className="border-y border-line bg-surface">
      <div className="page">
        <dl className="grid grid-cols-2 gap-px bg-line lg:grid-cols-4">
          {items.map((m) => (
            <div key={m.value} className="flex flex-col-reverse justify-end bg-surface px-4 py-6 sm:px-6 lg:text-center">
              <dt className="mt-1 font-mono text-[12px] font-medium uppercase leading-snug tracking-label text-muted [text-wrap:balance]">{m.label}</dt>
              <dd className="font-display text-[24px] font-bold tracking-tightest text-ink sm:text-[28px]">{m.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Reveal>
  )
}
