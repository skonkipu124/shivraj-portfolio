/** cubic-bezier(0.8, 0, 0.2, 1), the easing the work card icons share, as a function of 0 → 1. */
export function ease(t: number) {
  const [x1, y1, x2, y2] = [0.8, 0, 0.2, 1]
  const bez = (a: number, b: number, u: number) => 3 * a * u * (1 - u) ** 2 + 3 * b * u * u * (1 - u) + u ** 3
  let lo = 0
  let hi = 1
  for (let k = 0; k < 30; k++) {
    const mid = (lo + hi) / 2
    if (bez(x1, x2, mid) < t) lo = mid
    else hi = mid
  }
  return bez(y1, y2, (lo + hi) / 2)
}
