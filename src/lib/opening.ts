/** Longest the opening screen waits for the fonts, and the shortest time it stays so it never just flashes (ms). */
const FONT_WAIT = 300
const MIN_TIME = 700
const FADE = 400
/** The two index.html fetches early; the small code labels can arrive later. */
const MAIN_FONTS = ['16px "Inter Variable"', '700 16px "Plus Jakarta Sans Variable"']

let done = false

/**
 * Fades out the opening screen that index.html shows while the site loads. It waits for the main fonts, and on
 * the first visit of a session for the name to finish drawing. Later loads skip the drawing (html.opened).
 */
export function finishOpening() {
  if (done) return
  done = true
  const el = document.getElementById('opening')
  if (!el) return
  const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms))
  const again = document.documentElement.classList.contains('opened')
  const drawn = again ? 0 : Math.max(0, MIN_TIME - performance.now())
  const fonts = Promise.all(MAIN_FONTS.map((f) => document.fonts.load(f))).catch(() => {})
  Promise.all([wait(drawn), Promise.race([fonts, wait(FONT_WAIT)])]).then(() => {
    el.classList.add('opening-done')
    window.setTimeout(() => el.remove(), FADE)
    try {
      sessionStorage.setItem('sk-opened', '1')
    } catch {
      /* storage unavailable */
    }
  })
}
