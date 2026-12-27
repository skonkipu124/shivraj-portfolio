/** How the page glides, or doesn't for people who ask for less motion. */
export const glide = (): ScrollBehavior => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth')

/**
 * Scrolls to a part of the page and moves keyboard focus there too, so the next Tab (and a screen reader) carries on
 * from that part and not from the link that was pressed.
 */
export function jumpTo(target: string | HTMLElement | null) {
  const el = typeof target === 'string' ? document.getElementById(target) : target
  if (!el) return
  if (!el.hasAttribute('tabindex')) {
    el.setAttribute('tabindex', '-1')
    el.addEventListener('blur', () => el.removeAttribute('tabindex'), { once: true })
  }
  el.classList.add('jump-target')
  el.focus({ preventScroll: true })
  el.scrollIntoView({ behavior: glide() })
}
