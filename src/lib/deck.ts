import { useLayoutEffect, type FocusEvent, type RefObject } from 'react'

/**
 * Home, Selected Work: the heading and the cards hold still under the nav while the next cards rise from the bottom
 * and stack, then the footer slides up over the finished stack. It is all sticky positioning in the normal page
 * flow (`.deck` in index.css); this file measures the pieces, because their heights follow from their text.
 *
 * Three ways to lay it out, set as data-pin on the section:
 *   frame  the heading stays on screen with the cards
 *   cards  no room for both: the heading scrolls away and only the cards hold
 *   none   too short for even one card: everything scrolls normally
 */

const NAV = 68
/** nav to heading, and card to the bottom of the screen */
const PAD = 16
const EDGE = 8
/** Nothing is cut or reworded to fit a short window: heading and cards shrink together, but no further than this. */
const SMALLEST = 0.8

const cardsOf = (stack: Element) => Array.from(stack.querySelectorAll<HTMLElement>(':scope > .deck-card'))

/** The page scroll (px) at which card `i` settles into its place on the stack. */
export function dockedAt(stack: HTMLElement, i: number) {
  const cards = cardsOf(stack)
  let y = stack.getBoundingClientRect().top + window.scrollY
  for (let k = 0; k < i; k++) y += cards[k].offsetHeight + parseFloat(getComputedStyle(cards[k + 1]).marginTop)
  return y - parseFloat(getComputedStyle(cards[i]).top)
}

/** Tabbing to a card that another card or the footer is covering scrolls back to where that card is on top. */
export function revealFocused(e: FocusEvent<HTMLElement>) {
  if (!e.target.matches(':focus-visible')) return
  const stack = e.currentTarget
  const cards = cardsOf(stack)
  const i = cards.findIndex((c) => c.contains(e.target))
  if (i < 0 || getComputedStyle(cards[i]).position !== 'sticky') return
  window.scrollTo({ top: dockedAt(stack, i), behavior: 'instant' as ScrollBehavior })
}

export function useDeck(ref: RefObject<HTMLElement | null>, wide: boolean) {
  useLayoutEffect(() => {
    const deck = ref.current
    const head = deck?.querySelector<HTMLElement>('.deck-head')
    const stack = deck?.querySelector<HTMLElement>('.deck-stack')
    const footer = document.getElementById('contact')
    if (!deck || !head || !stack || !footer) return
    const cards = cardsOf(stack)
    const set = (name: string, value: string) => deck.style.setProperty(name, value)

    const measure = () => {
      // the smallest screen height, with a phone's toolbars showing: the same as 100svh in the styles
      const probe = deck.querySelector<HTMLElement>('.deck-screen')!
      const screen = probe.offsetHeight
      const headGap = parseFloat(getComputedStyle(head).marginBottom)
      const step = wide ? (screen < 720 ? 6 : 12) : 0
      let pin = 'cards'
      let cardTop = 0

      if (wide) {
        cards.forEach((c) => (c.style.minHeight = ''))
        /** How far down the screen the stack reaches at this size. */
        const reach = (zoom: number) => {
          set('--zoom', String(zoom))
          cardTop = NAV + PAD + head.offsetHeight + headGap
          return Math.max(...cards.map((c, i) => i * step + c.offsetHeight))
        }
        let zoom = 1
        let tall = reach(zoom)
        while (cardTop + tall + EDGE > screen && zoom > SMALLEST) {
          zoom = Math.max(SMALLEST, zoom - 0.01)
          tall = reach(zoom)
        }
        if (cardTop + tall + EDGE <= screen) pin = 'frame'
        else {
          tall = reach(1)
          cardTop = NAV + 12
        }
        // later cards reach the bottom of the tallest one, so nothing sticks out below them
        cards.forEach((c, i) => i > 0 && (c.style.minHeight = `${tall - i * step}px`))
      } else {
        set('--zoom', '1')
        cardTop = NAV + PAD + head.offsetHeight + headGap
        if (screen < 500) pin = 'none'
        else if (window.innerWidth >= 640 && screen - cardTop >= 480) pin = 'frame'
        else cardTop = NAV
      }

      deck.dataset.pin = pin
      set('--card-top', `${cardTop}px`)
      set('--step', `${step}px`)
      set('--cover', `${Math.min(screen, footer.offsetHeight)}px`)
      if (pin !== 'none') set('--travel', `${dockedAt(stack, cards.length - 1) - dockedAt(stack, 0)}px`)
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(footer)
    window.addEventListener('resize', measure)
    let current = true
    document.fonts?.ready.then(() => current && measure())
    return () => {
      current = false
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [ref, wide])
}
