export const MOTION = {
  press: 90,
  release: 160,
  fast: 180,
  page: 260,
  pageReverse: 220,
  theme: 250,
  splash: 1700,
  splashReduced: 600,
  themeReveal: 560,
} as const

export const EASING = {
  enter: 'cubic-bezier(0.215, 0.61, 0.355, 1)',
  exit: 'cubic-bezier(0.55, 0.055, 0.675, 0.19)',
  spring: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
} as const
