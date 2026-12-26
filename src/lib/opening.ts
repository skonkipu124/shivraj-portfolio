/** Longest the opening screen waits for the fonts, and how long it takes to fade (ms). */
const FONT_WAIT = 300
const FADE = 400
/** The two index.html fetches early; the small code labels can arrive later. */
const MAIN_FONTS = ['16px "Inter Variable"', '700 16px "Plus Jakarta Sans Variable"']

let done = false

/**
 * Fades out the opening screen that index.html shows while the site loads. It waits for the main fonts and
 * for the name to finish drawing (1.6s in index.css), so with the fade it shows for 2 seconds in all. With reduced
 * motion there is no drawing to wait for.
 */
export function finishOpening() {
  if (done) return
  done = true
  const el = document.getElementById('opening')
  if (!el) return
  const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms))
  const drawing = el.querySelector('svg')?.getAnimations()[0]
  const drawn = drawing?.finished.catch(() => {})
  const fonts = Promise.all(MAIN_FONTS.map((f) => document.fonts.load(f))).catch(() => {})
  Promise.all([drawn, Promise.race([fonts, wait(FONT_WAIT)])]).then(() => {
    el.classList.add('opening-done')
    window.setTimeout(() => el.remove(), FADE)
  })
}
