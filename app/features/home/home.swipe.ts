export const NAV_DRAG_THRESHOLD = 10
export const NAV_FLICK_DISTANCE = 32
export const NAV_FLICK_MS = 320

export const clampValue = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export const isHorizontalDrag = (dx: number, dy: number, threshold: number = NAV_DRAG_THRESHOLD) =>
  Math.abs(dx) > threshold && Math.abs(dx) > Math.abs(dy)

export const nearestIndex = (x: number, centers: readonly number[]): number =>
  centers.reduce((best, center, index) => (Math.abs(center - x) < Math.abs(centers[best]! - x) ? index : best), 0)

export const flickTarget = (current: number, dx: number, centers: readonly number[]): number => {
  const origin = centers[current]
  if (origin === undefined || dx === 0) {
    return current
  }
  const ahead = centers
    .map((center, index) => ({ center, index }))
    .filter(({ center }) => (dx > 0 ? center > origin : center < origin))
  if (!ahead.length) {
    return current
  }
  return ahead.reduce((best, item) => (Math.abs(item.center - origin) < Math.abs(best.center - origin) ? item : best)).index
}
