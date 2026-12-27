import { lazy } from 'react'
import type { Theme } from './theme'

/** The footer's drawings. They are a good share of the site's code and sit at the very bottom, so they load on the way down. */
const capricorn = () => import('../components/CapricornPoster')
const autumn = () => import('../components/AutumnScene')
const lake = () => import('../components/NightLakeScene')
const sky = () => import('../components/NightSky')

export const CapricornPoster = lazy(capricorn)
export const AutumnScene = lazy(autumn)
export const NightLakeScene = lazy(lake)
export const NightSky = lazy(sky)

/** Downloads a theme's drawings ahead of switching to it. Calling this again costs nothing. */
export function preloadScenes(theme: Theme) {
  const files: (() => Promise<unknown>)[] = theme === 'dark' ? [capricorn, lake, sky] : [autumn]
  files.forEach((load) => load().catch(() => {}))
}

let loading = 0
/** Call when a drawing starts loading on the page; call the function it returns once the drawing is there. */
export function sceneLoading() {
  loading++
  return () => {
    loading--
  }
}

export const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()))

/** Resolves once every drawing near the screen is in place and painted, or after `limit` ms. */
export async function scenesReady(limit: number) {
  const end = performance.now() + limit
  // a new drawing takes a frame or two to notice it is near the screen and start loading
  for (let i = 0; i < 3; i++) await nextFrame()
  while (loading > 0 && performance.now() < end) await nextFrame()
  await nextFrame()
  await nextFrame()
}
