import { useEffect, useState } from 'react'

/** Laptop windows too short for the roomy layout. Same rule as the `short:` variant in tailwind.config.js. */
export const SHORT = '(min-width: 1024px) and (max-height: 719px)'

/** Whether a media query matches, kept up to date as the window changes. */
export function useMedia(query: string) {
  const [matches, setMatches] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMatches(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return matches
}
