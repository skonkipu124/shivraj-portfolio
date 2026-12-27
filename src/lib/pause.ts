import { useSyncExternalStore } from 'react'

/**
 * The header's pause button (WCAG 2.2.2). It freezes everything that moves by itself: leaves, stars, the footer scenes,
 * the card videos and the small looping icons. The choice is kept between visits. Things people start themselves, such
 * as page changes and the light/dark switch, still play: they end within a few seconds.
 *
 * Looping CSS animations stop through the class on <html> (.motion-paused in index.css). Everything else asks here.
 */
const KEY = 'sk-motion-paused'
const listeners = new Set<() => void>()

let paused = false
try {
  paused = localStorage.getItem(KEY) === '1'
} catch {
  /* storage unavailable */
}
let pausedAt = performance.now()
/** Time spent paused so far (ms). */
let away = 0
document.documentElement.classList.toggle('motion-paused', paused)

export const isPaused = () => paused

/** Runs `cb` whenever motion is paused or resumed. Returns a function that stops it. */
export function onPauseChange(cb: () => void) {
  listeners.add(cb)
  return () => void listeners.delete(cb)
}

/** A clock that stands still while motion is paused, so everything carries on from where it stopped (ms). */
export const motionNow = (now = performance.now()) => (paused ? pausedAt : now) - away

export function togglePause() {
  const now = performance.now()
  if (paused) away += now - pausedAt
  else pausedAt = now
  paused = !paused
  try {
    if (paused) localStorage.setItem(KEY, '1')
    else localStorage.removeItem(KEY)
  } catch {
    /* storage unavailable */
  }
  document.documentElement.classList.toggle('motion-paused', paused)
  listeners.forEach((l) => l())
}

export const usePaused = () => useSyncExternalStore(onPauseChange, isPaused, () => false)
