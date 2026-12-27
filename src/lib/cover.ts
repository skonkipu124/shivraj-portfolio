/**
 * Knows when a screen hides the page: the opening screen from index.html, or the panel between pages. Work that nobody
 * would see, or that would make those screens stutter, waits here until the page is on show.
 */
let covers = 0
const waiting = new Set<() => void>()

/** Call when a screen starts hiding the page; call the function it returns when the screen leaves. */
export function cover() {
  covers++
  let up = true
  return () => {
    if (!up) return
    up = false
    if (--covers) return
    const run = [...waiting]
    waiting.clear()
    run.forEach((fn) => fn())
  }
}

/** Runs `fn` once nothing hides the page, or right away if nothing does. Returns a cancel function. */
export function afterCover(fn: () => void) {
  if (!covers) {
    fn()
    return () => {}
  }
  waiting.add(fn)
  return () => void waiting.delete(fn)
}
