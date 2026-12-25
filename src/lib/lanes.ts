/** The page column (1120px, see maxWidth.page in tailwind.config.js), where the reading happens. */
const COLUMN = 1120

/** Whether the screen is wide enough for something to drift beside the page column instead of behind it. */
export const hasMargins = (w: number) => w > COLUMN + 160

/** A random x across the screen or, when `quiet`, in one of the margins, `pad` px clear of the text if it can be. */
export function laneX(w: number, quiet: boolean, pad: number) {
  if (!quiet || !hasMargins(w)) return Math.random() * w
  const lane = Math.max(20, (w - COLUMN) / 2 - pad)
  const x = Math.random() * lane
  return Math.random() < 0.5 ? x : w - x
}
