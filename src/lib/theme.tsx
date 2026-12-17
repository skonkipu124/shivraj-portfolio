import { useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'
/** Holds a manual pick only. With nothing stored, the site follows the device's light/dark setting. */
const KEY = 'sk-theme-choice'
const listeners = new Set<() => void>()
const query = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null

function read(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

function systemTheme(): Theme {
  return query?.matches ? 'dark' : 'light'
}

function apply(next: Theme) {
  const root = document.documentElement
  if (root.classList.contains('dark') === (next === 'dark')) return
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.add('theme-switching')
    window.setTimeout(() => root.classList.remove('theme-switching'), 500)
  }
  root.classList.toggle('dark', next === 'dark')
  listeners.forEach((l) => l())
}

/** Shared theme store: the class on <html> is the source of truth (set before paint by index.html). */
export function setTheme(next: Theme) {
  try {
    // Picking what the device already uses goes back to following the device.
    if (next === systemTheme()) localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, next)
  } catch {
    /* storage unavailable */
  }
  apply(next)
}

// When the device switches light/dark (e.g. iOS auto at sunset), follow it and drop any manual pick.
query?.addEventListener('change', () => {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* storage unavailable */
  }
  apply(systemTheme())
})

export function useTheme() {
  const theme = useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    read,
    () => 'light' as Theme,
  )
  return { theme, toggle: () => setTheme(theme === 'dark' ? 'light' : 'dark') }
}
