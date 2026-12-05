import { describe, expect, it } from 'vitest'
import {
  canStartThemeSwipe,
  isThemeSwipeIntent,
  isVerticalIntent,
  revealRadius,
  themeSwipeProgress,
  themeSwipeTarget,
} from '~/core/theme/theme-swipe'

describe('theme swipe', () => {
  it('starts only in the middle band, away from the screen edges', () => {
    expect(canStartThemeSwipe(180, 370, 360, 740)).toBe(true)
    expect(canStartThemeSwipe(180, 100, 360, 740)).toBe(false)
    expect(canStartThemeSwipe(180, 700, 360, 740)).toBe(false)
    expect(canStartThemeSwipe(10, 370, 360, 740)).toBe(false)
    expect(canStartThemeSwipe(355, 370, 360, 740)).toBe(false)
  })

  it('needs a clearly horizontal movement', () => {
    expect(isThemeSwipeIntent(-40, 5)).toBe(true)
    expect(isThemeSwipeIntent(-40, 30)).toBe(false)
    expect(isThemeSwipeIntent(-10, 0)).toBe(false)
    expect(isVerticalIntent(5, 40)).toBe(true)
    expect(isVerticalIntent(40, 5)).toBe(false)
  })

  it('maps right to left to light and left to right to dark', () => {
    expect(themeSwipeTarget(-80)).toBe('light')
    expect(themeSwipeTarget(80)).toBe('dark')
  })

  it('reaches full progress at a third of the screen width', () => {
    expect(themeSwipeProgress(0, 360)).toBe(0)
    expect(themeSwipeProgress(-57.6, 360)).toBeCloseTo(0.5)
    expect(themeSwipeProgress(-200, 360)).toBe(1)
    expect(themeSwipeProgress(50, 0)).toBe(0)
  })

  it('covers the farthest corner with the reveal circle', () => {
    expect(revealRadius(0, 0, 300, 400)).toBe(500)
    expect(revealRadius(300, 400, 300, 400)).toBe(500)
  })
})
