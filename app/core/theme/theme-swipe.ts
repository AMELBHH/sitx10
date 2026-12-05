export const THEME_SWIPE = {
  bandTop: 0.3,
  bandBottom: 0.7,
  edge: 0.1,
  intent: 24,
  dominance: 1.6,
  distance: 0.32,
} as const

export type SwipeTheme = 'light' | 'dark'

export const canStartThemeSwipe = (x: number, y: number, width: number, height: number) =>
  y >= height * THEME_SWIPE.bandTop
  && y <= height * THEME_SWIPE.bandBottom
  && x >= width * THEME_SWIPE.edge
  && x <= width * (1 - THEME_SWIPE.edge)

export const isThemeSwipeIntent = (dx: number, dy: number) =>
  Math.abs(dx) >= THEME_SWIPE.intent && Math.abs(dx) >= Math.abs(dy) * THEME_SWIPE.dominance

export const isVerticalIntent = (dx: number, dy: number) => Math.abs(dy) >= THEME_SWIPE.intent && Math.abs(dy) > Math.abs(dx)

export const themeSwipeTarget = (dx: number): SwipeTheme => (dx < 0 ? 'light' : 'dark')

export const themeSwipeProgress = (dx: number, width: number) =>
  width <= 0 ? 0 : Math.min(1, Math.abs(dx) / (width * THEME_SWIPE.distance))

export const revealRadius = (x: number, y: number, width: number, height: number) =>
  Math.hypot(Math.max(x, width - x), Math.max(y, height - y))
