/**
 * The sky around the Capricorn, in the drawing's 1024 × 1536 space: the constellation's stars and lines,
 * the two great stars on the vertical axis, and the sparkles. CapricornArt draws these as crisp SVG over the dots.
 */

/** The eight stars of the sea-goat figure: horns, neck, shoulder, raised hoof, belly, tail, haunch, back. */
export const STARS = [
  { x: 493, y: 378, s: 1.2 },
  { x: 549, y: 505, s: 0.9 },
  { x: 431, y: 671, s: 0.95 },
  { x: 324, y: 750, s: 1.25 },
  { x: 502, y: 857, s: 0.95 },
  { x: 676, y: 890, s: 1.2 },
  { x: 721, y: 805, s: 0.85 },
  { x: 666, y: 684, s: 0.95 },
]
export const LINES: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 1],
]

/** Eight-point "great stars" on the vertical axis, with long thin rays. */
export const GREAT_STARS = [
  { x: 514, y: 203, s: 32, up: 52, down: 78 },
  { x: 514, y: 1338, s: 26, up: 128, down: 36 },
]
/** Four-point sparkles (outline style), and a few tiny solid ones. */
export const SPARKLES = [
  { x: 222, y: 560, s: 17, tall: 1.35 },
  { x: 808, y: 560, s: 17, tall: 1.35 },
  { x: 218, y: 441, s: 11, tall: 1.2 },
  { x: 808, y: 438, s: 11, tall: 1.2 },
  { x: 722, y: 483, s: 21, tall: 1.12 },
  { x: 757, y: 616, s: 7, tall: 1.1 },
]
export const SOLID_SPARKLES = [
  { x: 303, y: 560, s: 6 },
  { x: 601, y: 217, s: 6 },
  { x: 712, y: 600, s: 5.5 },
]
