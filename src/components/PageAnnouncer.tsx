import { useEffect, useRef, useState } from 'react'

/**
 * Links swap pages without a browser page load, which screen readers don't notice. This says the new page's name, and
 * if the link that was pressed is gone, moves keyboard focus to the top of the new page. While `hidden`, the panel is
 * still over the page and it waits.
 */
export default function PageAnnouncer({ path, hidden }: { path: string; hidden: boolean }) {
  const [name, setName] = useState('')
  const last = useRef(path)
  useEffect(() => {
    if (hidden || last.current === path) return
    last.current = path
    // a moment later, once the page is in place and has set its title
    const timer = window.setTimeout(() => {
      setName(document.title)
      if (document.activeElement === document.body) document.getElementById('main')?.focus({ preventScroll: true })
    }, 150)
    return () => window.clearTimeout(timer)
  }, [path, hidden])
  return (
    <p className="sr-only" role="status">
      {name}
    </p>
  )
}
