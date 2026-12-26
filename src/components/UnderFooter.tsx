import { useLayoutEffect, useRef, type FocusEvent, type ReactNode } from 'react'

/** Tabbing back to something the footer is covering scrolls up until the footer is out of its way. */
function uncoverFocused(e: FocusEvent<HTMLElement>) {
  if (!e.target.matches(':focus-visible')) return
  const footer = document.getElementById('contact')
  if (!footer) return
  const hidden = e.target.getBoundingClientRect().bottom - footer.getBoundingClientRect().top
  if (hidden > 0) window.scrollBy({ top: -(hidden + 24), behavior: 'instant' as ScrollBehavior })
}

/**
 * Holds a page's content still once its end is on screen, while the footer slides up over it. It is sticky positioning
 * in the normal page flow (`.cover` in index.css); this only measures the two heights it needs.
 */
export default function UnderFooter({ className = '', children }: { className?: string; children: ReactNode }) {
  const cover = useRef<HTMLDivElement>(null)
  const page = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const footer = document.getElementById('contact')
    if (!cover.current || !page.current || !footer) return
    const measure = () => {
      cover.current?.style.setProperty('--page', `${page.current?.offsetHeight ?? 0}px`)
      cover.current?.style.setProperty('--footer', `${footer.offsetHeight}px`)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(page.current)
    ro.observe(footer)
    return () => ro.disconnect()
  }, [])

  return (
    <div ref={cover} className="cover" onFocus={uncoverFocused}>
      <div ref={page} className={`cover-page ${className}`}>
        {children}
      </div>
      <div className="cover-runout" aria-hidden />
    </div>
  )
}
