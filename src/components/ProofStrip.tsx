import { Reveal } from '../lib/motion'

/** Full-bleed KPI band: white surface, hairline rules top and bottom. */
export default function ProofStrip({ items }: { items: { value: string; label: string }[] }) {
  return (
    <Reveal className="border-y border-line bg-surface">
      <div className="page">
        <dl className="grid grid-cols-2 gap-px bg-line lg:grid-cols-4">
          {items.map((m) => (
            <div key={m.value} className="flex flex-col-reverse justify-end bg-surface px-4 py-6 sm:px-6">
              <dt className="mt-1 font-mono text-[11.5px] font-medium uppercase leading-snug tracking-label text-muted">{m.label}</dt>
              <dd className="font-display text-[24px] font-bold tracking-tightest text-ink sm:text-[28px]">{m.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Reveal>
  )
}
