import { useSyncExternalStore } from 'react'
import { preloadScenes } from './scenes'

export type Theme = 'light' | 'dark'
/** Holds a manual pick only. With nothing stored, the site follows the device's light/dark setting. */
const KEY = 'sk-theme-choice'
const listeners = new Set<() => void>()
const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => listeners.delete(cb)
}
const query = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null

function read(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

function systemTheme(): Theme {
  return query?.matches ? 'dark' : 'light'
}

/** `fade` blends the colors; the sky (ThemeSky.tsx) swaps them out of sight instead. */
function apply(next: Theme, fade: boolean) {
  const root = document.documentElement
  if (read() === next) return
  if (fade && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.add('theme-switching')
    window.setTimeout(() => root.classList.remove('theme-switching'), 500)
  }
  root.classList.toggle('dark', next === 'dark')
  listeners.forEach((l) => l())
}

/** A switch in progress: the sky opens from (x, y), the middle of the button that was pressed. */
export type ThemeSwitch = { to: Theme; x: number; y: number }
let current: ThemeSwitch | null = null

/**
 * Shared theme store: the class on <html> is the source of truth (set before paint by index.html).
 * Starts the sky, which calls `swapTheme` once it covers the page and `endSwitch` when it is gone. Presses in between
 * do nothing, so pressing quickly can't pile up switches.
 */
function setTheme(next: Theme, button: Element) {
  if (current) return
  try {
    // Picking what the device already uses goes back to following the device.
    if (next === systemTheme()) localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, next)
  } catch {
    /* storage unavailable */
  }
  preloadScenes(next)
  const box = button.getBoundingClientRect()
  current = { to: next, x: box.left + box.width / 2, y: box.top + box.height / 2 }
  listeners.forEach((l) => l())
}

export const swapTheme = (next: Theme) => apply(next, false)

export function endSwitch() {
  current = null
  listeners.forEach((l) => l())
}

export const useThemeSwitch = () => useSyncExternalStore(subscribe, () => current, () => null)

// When the device switches light/dark (e.g. iOS auto at sunset), follow it and drop any manual pick.
query?.addEventListener('change', () => {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* storage unavailable */
  }
  apply(systemTheme(), true)
})

export function useTheme() {
  const theme = useSyncExternalStore(
    subscribe,
    read,
    () => 'light' as Theme,
  )
  const other: Theme = theme === 'dark' ? 'light' : 'dark'
  return { theme, toggle: (button: Element) => setTheme(other, button), prepare: () => preloadScenes(other) }
}
