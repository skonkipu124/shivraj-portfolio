/** The Capricorn's stars, shared by the footer's poster (CapricornStars) and the small one in the header (HeaderCanopy). */

type SignStar = { x: number; y: number; r: number; ri: number; rot: number }

/** Where the stars sit (drawing units), their outer and inner radius, and their turn in degrees. */
export const SIGN_STARS: SignStar[] = [
  { x: 742.8, y: 238.0, r: 19.8, ri: 12.2, rot: -30.8 },
  { x: 686.5, y: 316.1, r: 29.8, ri: 17.0, rot: -26.5 },
  { x: 155.9, y: 408.3, r: 28.0, ri: 16.8, rot: -35.8 },
  { x: 382.9, y: 415.1, r: 18.5, ri: 11.5, rot: -30.8 },
  { x: 78.0, y: 431.7, r: 19.2, ri: 11.8, rot: -30.5 },
  { x: 159.4, y: 486.8, r: 12.7, ri: 7.2, rot: 35.0 },
  { x: 246.6, y: 560.6, r: 20.0, ri: 12.2, rot: -28.9 },
  { x: 488.9, y: 611.9, r: 10.5, ri: 6.5, rot: -28.8 },
  { x: 444.2, y: 648.8, r: 18.8, ri: 11.8, rot: -29.7 },
]
/** Which stars are joined. */
export const SIGN_LINKS: [number, number][] = [[0, 1], [1, 3], [1, 7], [2, 3], [2, 4], [4, 5], [5, 6], [6, 8], [7, 8]]

/** the part of the drawing to fit into a box: the stars, with a little air around them (x and y are its middle) */
export const SIGN_VIEW = { x: 410.4, y: 443.4, w: 730, h: 480 }

/** The ten corners of a star, starting with a point. */
export const starCorners = ({ x, y, r, ri, rot }: SignStar) =>
  Array.from({ length: 10 }, (_, k): [number, number] => {
    const a = (rot * Math.PI) / 180 + (k * Math.PI) / 5
    const rr = k % 2 ? ri : r
    return [x + Math.cos(a) * rr, y + Math.sin(a) * rr]
  })
