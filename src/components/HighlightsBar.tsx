import type { LucideIcon } from 'lucide-react'
import { Reveal } from '../lib/motion'

/** `short` is the label for phones, so each one stays on a single line. */
export type Highlight = { value: string; label: string; short?: string; Icon: LucideIcon }

/** Floating rounded bar of key facts: one row on laptops, two by two on phones and tablets. */
export default function HighlightsBar({ items }: { items: Highlight[] }) {
  return (
    <Reveal className="page">
      <dl
        aria-label="Highlights"
        className="grid grid-cols-2 overflow-hidden rounded-[20px] border border-teal/35 bg-surface/[0.92] shadow-[0_6px_20px_-12px_rgb(var(--c-teal)_/_0.28)] lg:grid-cols-4 lg:py-3"
      >
        {items.map(({ value, label, short = label, Icon }) => (
          <div
            key={value}
            className="flex border-line-strong px-3 py-2.5 even:border-l [@media(max-width:350px)]:px-2 sm:px-8 [&:nth-child(n+3)]:border-t lg:justify-center lg:px-2 lg:py-0 lg:[&:nth-child(n+2)]:border-l lg:[&:nth-child(n+3)]:border-t-0"
          >
            {/* the value reads first on screen; the label comes first in the markup, as a list of terms needs */}
            <div className="relative flex flex-col-reverse justify-end gap-0.5 pl-[26px] sm:pl-[30px]">
              <dt className="whitespace-nowrap text-[12px] leading-[1.3] text-body sm:text-[13px] [@media(max-width:350px)]:text-[11px]">
                <Icon size={17} className="absolute left-0 top-1/2 -translate-y-1/2 text-teal" aria-hidden />
                <span className="sm:hidden">{short}</span>
                <span className="hidden sm:inline">{label}</span>
              </dt>
              <dd className="whitespace-nowrap font-display text-[16px] font-bold leading-[1.15] tracking-tightest text-ink sm:text-[18px]">{value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </Reveal>
  )
}
