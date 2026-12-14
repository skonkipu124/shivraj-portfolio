import type { ReactNode } from 'react'

/** Neutral app chrome used to frame every coded product preview. */
export default function BrowserFrame({
  title,
  badge,
  children,
  className = '',
}: {
  title: string
  badge?: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`overflow-hidden rounded-xl border border-line bg-surface ${className}`}>
      <div className="flex h-9 items-center gap-3 border-b border-line bg-subtle px-3">
        <div className="flex gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
        </div>
        <div className="flex h-6 min-w-0 flex-1 items-center justify-center rounded-md border border-line bg-surface px-2">
          <span className="truncate font-mono text-[10.5px] font-semibold text-ink lg:font-normal lg:text-muted">{title}</span>
        </div>
        {badge ? (
          <span className="hidden font-mono text-[10px] font-semibold uppercase tracking-label text-teal sm:inline">{badge}</span>
        ) : (
          <span className="w-10" aria-hidden />
        )}
      </div>
      {children}
    </div>
  )
}
