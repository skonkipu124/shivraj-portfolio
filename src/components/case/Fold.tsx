import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'

/** Supporting detail behind one button, so the main story stays short. `onOpen` gets the opened element. */
export default function Fold({ label, className = '', onOpen, children }: { label: string; className?: string; onOpen?: (el: HTMLDetailsElement) => void; children: ReactNode }) {
  return (
    <details
      className={`group ${className}`}
      onToggle={(e) => {
        if (e.currentTarget.open) onOpen?.(e.currentTarget)
      }}
    >
      <summary className="inline-flex min-h-[48px] cursor-pointer list-none items-center gap-2 rounded-full border border-line bg-surface px-5 py-2 text-[15px] font-semibold leading-snug text-ink transition-colors hover:border-teal hover:text-teal [&::-webkit-details-marker]:hidden">
        {label}
        <ChevronDown size={18} className="shrink-0 transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="mt-5">{children}</div>
    </details>
  )
}
