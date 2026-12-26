/** Longest the opening screen waits for the fonts, how long the name glides to the header, and the fades (ms). */
const FONT_WAIT = 300
const GLIDE = 800
const LAND_FADE = 150
const FADE = 400
/** The two index.html fetches early; the small code labels can arrive later. */
const MAIN_FONTS = ['16px "Inter Variable"', '700 16px "Plus Jakarta Sans Variable"']

/**
 * The drawn name in index.html is the header logo's text as outlines: its size, left edge and baseline in the
 * drawing's units, and how far down its line of text the font puts the baseline (in font sizes, which browsers
 * round to whole pixels).
 */
const NAME = { width: 796, fontSize: 100, left: 0, baseline: 80, ascent: 1.038 }

let done = false

/** The transform that puts the drawn name exactly over the header logo. */
function overLogo(svg: SVGSVGElement, logo: HTMLElement) {
  const text = document.createRange()
  text.selectNodeContents(logo)
  const to = text.getBoundingClientRect()
  const from = svg.getBoundingClientRect()
  const fontSize = parseFloat(getComputedStyle(logo).fontSize)
  const unit = fontSize / NAME.fontSize
  const x = to.left - NAME.left * unit - from.left
  const y = to.top + Math.round(NAME.ascent * fontSize) - NAME.baseline * unit - from.top
  return `translate(${x}px, ${y}px) scale(${(unit * NAME.width) / from.width})`
}

/**
 * Ends the opening screen that index.html shows while the site loads. Once the main fonts are here and the name has
 * finished drawing (1.2s in index.css), the name glides to the top left and becomes the header logo as the page
 * appears behind it, a little over 2 seconds in all. With reduced motion the screen only fades out.
 */
export function finishOpening() {
  if (done) return
  done = true
  const el = document.getElementById('opening')
  if (!el) return
  const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms))
  const svg = el.querySelector('svg')
  const drawing = svg?.getAnimations()[0]
  const drawn = drawing?.finished.catch(() => {})
  const fonts = Promise.all(MAIN_FONTS.map((f) => document.fonts.load(f))).catch(() => {})
  Promise.all([drawn, Promise.race([fonts, wait(FONT_WAIT)])]).then(async () => {
    const logo = document.getElementById('site-logo')
    if (svg && logo && drawing) {
      el.classList.add('opening-fly')
      const glide = svg.animate([{ transform: 'none' }, { transform: overLogo(svg, logo) }], {
        duration: GLIDE,
        easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
        fill: 'forwards',
      })
      await glide.finished.catch(() => {})
      el.classList.add('opening-landed')
      await wait(LAND_FADE)
    } else {
      el.classList.add('opening-done')
      await wait(FADE)
    }
    el.remove()
  })
}
