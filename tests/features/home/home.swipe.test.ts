import { describe, expect, it } from 'vitest'
import { homeTabIndex } from '~/features/home/home.routes'
import { clampValue, flickTarget, isHorizontalDrag, nearestIndex } from '~/features/home/home.swipe'

const RTL_CENTERS = [311, 224, 137, 50]
const LTR_CENTERS = [50, 137, 224, 311]

describe('home swipe', () => {
  it('starts dragging only on a horizontal movement', () => {
    expect(isHorizontalDrag(14, 3)).toBe(true)
    expect(isHorizontalDrag(6, 0)).toBe(false)
    expect(isHorizontalDrag(14, 20)).toBe(false)
  })

  it('picks the tab under the finger', () => {
    expect(nearestIndex(140, RTL_CENTERS)).toBe(2)
    expect(nearestIndex(300, LTR_CENTERS)).toBe(3)
    expect(clampValue(400, 50, 311)).toBe(311)
  })

  it('moves one tab in the flick direction whatever the layout direction', () => {
    expect(flickTarget(0, -40, RTL_CENTERS)).toBe(1)
    expect(flickTarget(0, 40, RTL_CENTERS)).toBe(0)
    expect(flickTarget(1, 40, LTR_CENTERS)).toBe(2)
    expect(flickTarget(3, 40, LTR_CENTERS)).toBe(3)
    expect(flickTarget(2, 0, LTR_CENTERS)).toBe(2)
  })

  it('finds the tab position of a home route', () => {
    expect(homeTabIndex('/creator/profile')).toBe(2)
    expect(homeTabIndex('/advertiser/agreements')).toBe(3)
    expect(homeTabIndex('/login')).toBeNull()
  })
})
