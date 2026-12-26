/** Longest the opening screen waits for the fonts, how long the name glides to the header, and the fades (ms). */
const FONT_WAIT = 300
const GLIDE = 800
const LAND_FADE = 150
const FADE = 400
/** Whatever happens, the opening screen is gone this long after the page is ready (ms). */
const LIMIT = 5000
/** Longest the glide waits for the browser to finish setting up the page, so it starts on a free moment (ms). */
const SETTLE = 250
/** Motion blur: faint copies of the name, each this far behind the last (ms), fading toward the tail. */
const TRAIL = 10
const TRAIL_STEP = 1.5
const TRAIL_OPACITY = 0.14
/** The two index.html fetches early; the small code labels can arrive later. */
const MAIN_FONTS = ['16px "Inter Variable"', '700 16px "Plus Jakarta Sans Variable"']

/**
 * The drawn name in index.html is the header logo's text as outlines: its size, left edge and baseline in the
 * drawing's units, and how far down its line of text the font puts the baseline (in font sizes, which browsers
 * round to whole pixels).
 */
const NAME = { width: 796, fontSize: 100, left: 0, baseline: 80, ascent: 1.038 }

let done = false
let open = () => {}
const opened = new Promise<void>((r) => {
  open = r
})

/**
 * Runs `fn` once the opening screen has gone, or right away if there is none. For downloads and other work the page
 * can start a moment later, because anything heavy during the glide makes it stutter. Returns a cancel function.
 */
export function afterOpening(fn: () => void) {
  if (!document.getElementById('opening')) {
    fn()
    return () => {}
  }
  let live = true
  opened.then(() => live && fn())
  return () => {
    live = false
  }
}

/** Resolves when the browser is idle, or after `ms`. Safari has no requestIdleCallback, so it waits two frames. */
const idle = (ms: number) =>
  new Promise<void>((r) => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(() => r(), { timeout: ms })
    else requestAnimationFrame(() => requestAnimationFrame(() => r()))
  })

/** Copies of the name under the real one. They run the same glide slightly late, so they only show while it moves. */
function addTrail(svg: SVGSVGElement) {
  const { left, top, width } = svg.getBoundingClientRect()
  return Array.from({ length: TRAIL }, () => {
    const copy = svg.cloneNode(true) as SVGSVGElement
    copy.style.cssText = `position:absolute;left:${left}px;top:${top}px;width:${width}px;animation:none;opacity:0`
    svg.before(copy)
    return copy
  })
}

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
  if (!el) return open()
  const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms))
  const end = () => {
    const logo = document.getElementById('site-logo')
    if (logo) logo.style.opacity = ''
    el.remove()
    open()
  }
  const limit = window.setTimeout(end, LIMIT)
  const svg = el.querySelector('svg')
  const drawing = svg?.getAnimations()[0]
  const drawn = drawing?.finished.catch(() => {})
  const fonts = Promise.all(MAIN_FONTS.map((f) => document.fonts.load(f))).catch(() => {})
  Promise.all([drawn, Promise.race([fonts, wait(FONT_WAIT)])]).then(async () => {
    if (drawing) await idle(SETTLE)
    const logo = document.getElementById('site-logo')
    if (svg && logo && drawing) {
      const transform = overLogo(svg, logo)
      const trail = addTrail(svg)
      logo.style.opacity = '0'
      el.classList.add('opening-fly')
      const glide = (name: SVGSVGElement, delay: number) =>
        name.animate([{ transform: 'none' }, { transform }], {
          duration: GLIDE,
          delay,
          easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
          fill: 'both',
        })
      trail.forEach((copy, i) => {
        glide(copy, (i + 1) * TRAIL_STEP)
        // strongest halfway, where the name moves fastest, and gone at both ends so the name starts and lands sharp
        const peak = TRAIL_OPACITY * (1 - i / TRAIL)
        copy.animate({ opacity: [0, 0, peak, 0, 0], offset: [0, 0.15, 0.5, 0.85, 1] }, GLIDE)
      })
      await glide(svg, 0).finished.catch(() => {})
      logo.style.opacity = ''
      el.classList.add('opening-landed')
      await wait(LAND_FADE)
    } else {
      el.classList.add('opening-done')
      await wait(FADE)
    }
    window.clearTimeout(limit)
    end()
  })
}
