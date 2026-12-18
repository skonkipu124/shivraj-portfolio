/**
 * Geometry for the footer's Capricorn illustration, in a 400 × 600 drawing space.
 *
 * Everything here is hand-placed: a rearing sea-goat facing left (goat's head, horns, mane and front legs
 * at the top, a scaled fish tail curling down into a fin), a rock under the raised hoof, waves at the base,
 * and a dotted halo with crosshair axes behind it. The renderer shades the filled shapes with dots
 * (stipple), so these are outlines, not artwork files.
 */

export const W = 400
export const H = 600

// ── The real Capricornus stars (J2000), rotated a quarter-turn so the horns (α, β) sit on the head
// and Deneb Algedi (δ) lands on the tail fin. Rotation and scale keep the true shape of the pattern.
type Star = { id: string; ra: number; dec: number; mag: number }
const STARS: Star[] = [
  { id: 'alpha', ra: 20.3009, dec: -12.545, mag: 3.57 }, // Algedi
  { id: 'beta', ra: 20.3502, dec: -14.781, mag: 3.08 }, // Dabih
  { id: 'psi', ra: 20.7683, dec: -25.271, mag: 4.14 },
  { id: 'omega', ra: 20.8637, dec: -26.919, mag: 4.11 },
  { id: 'a24', ra: 21.1188, dec: -25.006, mag: 4.5 },
  { id: 'zeta', ra: 21.4445, dec: -22.411, mag: 3.74 },
  { id: 'delta', ra: 21.784, dec: -16.127, mag: 2.85 }, // Deneb Algedi
  { id: 'gamma', ra: 21.6682, dec: -16.662, mag: 3.67 }, // Nashira
  { id: 'iota', ra: 21.3708, dec: -16.834, mag: 4.28 },
  { id: 'theta', ra: 21.0991, dec: -17.233, mag: 4.07 },
]

// The usual Capricornus stick figure.
export const LINES: [string, string][] = [
  ['alpha', 'beta'],
  ['beta', 'psi'],
  ['psi', 'omega'],
  ['omega', 'a24'],
  ['a24', 'zeta'],
  ['zeta', 'delta'],
  ['delta', 'gamma'],
  ['gamma', 'iota'],
  ['iota', 'theta'],
  ['theta', 'beta'],
]

const RA0 = 21.04
const DEC0 = -19.7
const SKY_SCALE = 14 * 1.1
const COS0 = Math.cos((DEC0 * Math.PI) / 180)
export const STAR_POS = STARS.map((s) => {
  // sky plane: east to the left, north up
  const dx = -(s.ra - RA0) * 15 * COS0 * SKY_SCALE
  const dy = -(s.dec - DEC0) * SKY_SCALE
  // quarter-turn counter-clockwise on screen
  return { id: s.id, x: 210 + dy, y: 300 - dx, size: 3 + (4.6 - s.mag) * 2.2 }
})
export const starById = Object.fromEntries(STAR_POS.map((s) => [s.id, s])) as Record<string, (typeof STAR_POS)[number]>

// ── Filled shapes (stippled) ────────────────────────────────────────────────

/** Goat: head, neck, chest and forequarters, ending where the fish tail takes over. */
export const GOAT =
  'M 110 112 C 100 112, 92 116, 88 122 C 76 136, 60 156, 48 170 C 42 176, 40 182, 44 186 ' +
  'C 50 192, 58 194, 64 192 C 76 190, 90 182, 100 178 C 104 198, 110 222, 120 242 ' +
  'C 130 258, 126 284, 136 304 C 146 326, 166 342, 192 350 C 224 360, 256 362, 282 360 L 300 376 ' +
  'C 330 356, 346 316, 336 282 C 326 254, 302 236, 276 226 C 252 218, 232 212, 214 200 ' +
  'C 192 184, 168 160, 152 138 C 144 124, 128 112, 110 112 Z'

export const EAR = 'M 130 124 C 146 116, 164 118, 176 128 C 160 138, 142 138, 130 124 Z'

export const HORN_FRONT =
  'M 100 118 C 112 86, 150 64, 196 64 C 224 64, 244 80, 238 102 C 234 88, 220 80, 204 80 ' +
  'C 166 80, 136 98, 120 116 Z'
export const HORN_BACK =
  'M 114 112 C 130 76, 170 52, 214 48 C 242 46, 262 58, 262 76 C 252 64, 236 62, 220 64 ' +
  'C 182 68, 150 88, 130 112 Z'
/** Centre lines along each horn, used to place the ridges. */
export const HORN_SPINES = [
  'M 110 117 C 124 90, 160 72, 200 72 C 222 72, 236 82, 238 94',
  'M 122 112 C 140 80, 176 60, 216 56 C 238 54, 254 62, 260 70',
]

/** Raised foreleg reaching over the rock, and the second foreleg tucked under the chest. */
export const LEG_FRONT =
  'M 142 258 C 124 250, 104 246, 90 248 C 80 249, 74 254, 72 262 C 70 272, 66 282, 62 290 ' +
  'L 54 302 L 64 310 L 72 302 C 76 294, 80 284, 84 274 C 88 268, 96 266, 106 268 ' +
  'C 120 272, 132 282, 146 294 Z'
export const LEG_BACK =
  'M 152 300 C 138 304, 122 312, 112 322 C 104 330, 100 340, 102 348 C 104 356, 106 362, 106 366 ' +
  'L 102 380 L 118 384 L 120 370 C 118 362, 116 354, 116 348 C 116 342, 122 336, 130 332 ' +
  'C 142 326, 154 324, 162 322 Z'

/** Fish half: from the goat's hindquarters, curling down and left into the fin. */
export const TAIL =
  'M 300 376 C 330 356, 346 316, 336 282 C 362 330, 366 400, 336 450 C 308 490, 262 504, 208 502 ' +
  'L 200 500 L 202 486 C 246 488, 286 466, 306 436 C 320 412, 318 388, 300 376 Z'

export const FIN =
  'M 206 484 C 188 462, 170 440, 148 418 C 150 444, 158 468, 168 488 C 140 496, 112 512, 88 540 ' +
  'C 128 528, 170 516, 210 506 Z'
export const FIN_ROOT = { x: 206, y: 495 }
export const HOOVES = ['M 63 291 C 58 296, 55 300, 54 303 C 58 307, 62 309, 65 309 L 71 302 Z', 'M 106 368 C 104 374, 102 378, 102 381 C 107 383, 113 384, 118 384 L 120 371 Z']

export const ROCK =
  'M 18 560 L 22 520 L 14 490 L 26 470 L 30 440 L 40 420 L 36 396 L 48 372 L 52 346 L 58 326 ' +
  'L 64 314 L 70 318 L 74 334 L 82 352 L 80 372 L 92 390 L 96 414 L 108 430 L 104 452 L 118 474 ' +
  'L 116 500 L 126 530 L 124 560 Z'

export const EYE = 'M 76 140 Q 84 134 93 140 Q 84 145 76 140 Z'

// ── Line details ────────────────────────────────────────────────────────────

/** Beard strands hanging from the chin. */
export const BEARD = [
  'M 58 192 C 56 206, 60 220, 56 234',
  'M 64 192 C 64 208, 68 224, 64 242',
  'M 71 190 C 72 206, 78 222, 74 246',
  'M 78 188 C 82 204, 86 220, 84 240',
  'M 86 185 C 90 200, 94 214, 92 230',
]

/** Mane: long wavy strands from the back of the head down the neck to the shoulder. */
export const MANE = [
  'M 116 130 C 124 152, 116 176, 124 198 C 130 214, 126 230, 132 244',
  'M 130 134 C 140 158, 134 182, 144 204 C 150 220, 148 236, 154 252',
  'M 144 142 C 156 164, 152 188, 164 210 C 170 224, 170 240, 176 256',
  'M 160 154 C 172 174, 172 196, 184 216 C 190 228, 192 242, 198 256',
  'M 178 168 C 190 184, 194 204, 206 220 C 212 230, 216 242, 222 252',
  'M 106 130 C 110 148, 106 164, 110 180',
]

/** Hair strokes along the barrel of the body. */
export const FUR = [
  'M 226 222 C 244 244, 254 270, 256 300',
  'M 254 230 C 272 252, 282 278, 284 308',
  'M 282 242 C 298 262, 306 288, 306 318',
  'M 168 330 C 190 342, 216 348, 244 350',
]

/** Fin rays fan out from the root to points along the fin's edge. */
export const FIN_RAYS = [
  [150, 428], [154, 442], [158, 456], [162, 470], [166, 482], [150, 500], [130, 510], [110, 522], [94, 534],
] as const

/** Wave curls along the base: centre, radius, and which way the curl turns. */
export const WAVES = [
  { x: 150, y: 552, r: 16, dir: 1 },
  { x: 236, y: 538, r: 18, dir: -1 },
  { x: 306, y: 522, r: 16, dir: -1 },
  { x: 360, y: 486, r: 12, dir: -1 },
  { x: 274, y: 572, r: 13, dir: 1 },
  { x: 92, y: 572, r: 12, dir: 1 },
  { x: 350, y: 556, r: 11, dir: -1 },
]

/** Halo behind the figure, and the crosshair axes with sparkles where they cross it. */
export const HALO = { x: 205, y: 250, r: 165 }
export const AXES = [
  { x1: 205, y1: 2, x2: 205, y2: 40 },
  { x1: 205, y1: 556, x2: 205, y2: 598 },
  { x1: 4, y1: 250, x2: 52, y2: 250 },
  { x1: 358, y1: 250, x2: 396, y2: 250 },
]
export const SPARKLES = [
  { x: 205, y: 30, size: 11 },
  { x: 205, y: 572, size: 10 },
  { x: 40, y: 250, size: 7 },
  { x: 370, y: 250, size: 7 },
  { x: 318, y: 150, size: 6 },
  { x: 36, y: 120, size: 4.5 },
  { x: 356, y: 128, size: 4.5 },
  { x: 290, y: 108, size: 3 },
  { x: 372, y: 330, size: 3.5 },
]
export const DIAMONDS = [
  { x: 205, y: 6 }, { x: 205, y: 556 }, { x: 205, y: 594 },
]

/** Four-point sparkle centred on (x, y): long thin rays, pinched waist. */
export function sparklePath(x: number, y: number, s: number) {
  const w = s * 0.18
  return (
    `M ${x} ${y - s} Q ${x + w} ${y - w}, ${x + s} ${y} Q ${x + w} ${y + w}, ${x} ${y + s} ` +
    `Q ${x - w} ${y + w}, ${x - s} ${y} Q ${x - w} ${y - w}, ${x} ${y - s} Z`
  )
}
