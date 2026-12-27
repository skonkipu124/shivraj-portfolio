export const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms))

/** Waits for `n` frames. Browsers draw none in a tab that is in the background, so a frame never takes over 100 ms. */
export async function frames(n: number) {
  for (let i = 0; i < n; i++) await Promise.race([new Promise((r) => requestAnimationFrame(r)), wait(100)])
}
