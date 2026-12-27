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

/** `fade` blends the colors; the switch (ThemeSky.tsx) swaps them out of sight instead. */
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

/** The theme being switched to, while a switch is in progress. */
let current: Theme | null = null

/**
 * Shared theme store: the class on <html> is the source of truth (set before paint by index.html).
 * Starts the transition, which calls `swapTheme` once the page is out of sight and `endSwitch` when it is back. Presses in between
 * do nothing, so pressing quickly can't pile up switches.
 */
function setTheme(next: Theme) {
  if (current) return
  try {
    // Picking what the device already uses goes back to following the device.
    if (next === systemTheme()) localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, next)
  } catch {
    /* storage unavailable */
  }
  preloadScenes(next)
  current = next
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
  return { theme, toggle: () => setTheme(other), prepare: () => preloadScenes(other) }
}
