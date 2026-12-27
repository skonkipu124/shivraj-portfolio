import { loadScenes, preloadScenes, scenesReady } from './scenes'
import { frames, wait } from './wait'

/** Longest a screen waits for what the reader sees first: the fonts, and the pictures on and just below the screen (ms). */
const FIRST = 8000
/** The rest of the page is waited for too, but only until this long after the screen came up (ms). It keeps loading after. */
const REST = 4000
/** How far past the edges of the screen still counts as seen first, in screen heights. */
const MARGIN = 0.25

const within = (ms: number, work: Promise<unknown>[]) => Promise.race([Promise.all(work), wait(Math.max(0, ms))])

/** Downloads a picture and unpacks it, so it shows in the same frame as the page. A broken one counts as done. */
const decoded = (img: HTMLImageElement) => img.decode().catch(() => {})

const loaded = (img: HTMLImageElement) =>
  img.complete
    ? Promise.resolve()
    : new Promise<void>((done) => {
        img.addEventListener('load', () => done(), { once: true })
        img.addEventListener('error', () => done(), { once: true })
      })

/** How many of the later pictures download at once. Few, so that a page opened in the meantime isn't kept waiting. */
const AT_ONCE = 4
let latest = 0

/** Downloads pictures in page order, and stops when another page opens. */
async function loadInOrder(images: HTMLImageElement[]) {
  const page = latest
  const queue = [...images]
  const next = async () => {
    for (let img = queue.shift(); img && page === latest; img = queue.shift()) {
      img.loading = 'eager'
      await loaded(img)
    }
  }
  await Promise.all(Array.from({ length: AT_ONCE }, next))
}

function poster(video: HTMLVideoElement) {
  const img = new Image()
  img.src = video.poster
  return img
}

/**
 * Resolves once the page in #main is really there. The opening screen and the panel between pages stay up until then.
 * First come the fonts and the pictures the reader lands on, then every other picture and the footer's drawings.
 * On a slow connection the reader gets in once the first part is here, and the rest carries on in the background.
 *
 * `since` is when the screen came up (performance.now()). The footer is drawn after `calm`, because that is heavy
 * enough to make an animation skip.
 */
export async function pageReady(since: number, calm: Promise<unknown> = Promise.resolve()) {
  const page = ++latest
  await frames(2) // the page is laid out, has asked for its fonts and has scrolled to its place
  const main = document.getElementById('main')
  if (!main) return
  // pictures in a part that is hidden at this screen size have no box, and are left alone
  const shown = <T extends Element>(tag: string) => [...main.querySelectorAll<T>(tag)].filter((el) => el.getClientRects().length > 0)
  const margin = window.innerHeight * MARGIN
  const isFirst = (el: Element) => {
    const { top, bottom } = el.getBoundingClientRect()
    return bottom > -margin && top < window.innerHeight + margin
  }
  const images = shown<HTMLImageElement>('img')
  const posters = shown<HTMLVideoElement>('video[poster]')
  const first = [...images.filter(isFirst), ...posters.filter(isFirst).map(poster)]
  first.forEach((img) => (img.loading = 'eager'))
  await within(FIRST, [document.fonts.ready, ...first.map(decoded)])

  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
  if (saveData || page !== latest) return
  preloadScenes(document.documentElement.classList.contains('dark') ? 'dark' : 'light')
  const left = since + REST - performance.now()
  const footer = calm.then(() => {
    loadScenes()
    return scenesReady(REST)
  })
  await within(left, [footer, loadInOrder(images), ...posters.map((v) => loaded(poster(v)))])
}
