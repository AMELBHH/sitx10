import { describe, expect, it } from 'vitest'
import { STEP_FILL_STAGGER_MS, stepDirection, stepFillDelay } from '~/core/registration/step-progress'

describe('step progress', () => {
  it('fills the newly reached segments one after another when moving forward', () => {
    expect(stepFillDelay(1, 0, 3)).toBe(0)
    expect(stepFillDelay(2, 0, 3)).toBe(STEP_FILL_STAGGER_MS)
    expect(stepFillDelay(3, 0, 3)).toBe(STEP_FILL_STAGGER_MS * 2)
    expect(stepFillDelay(0, 0, 3)).toBe(0)
    expect(stepFillDelay(4, 0, 3)).toBe(0)
  })

  it('empties segments from the far end when moving back', () => {
    expect(stepFillDelay(3, 3, 1)).toBe(0)
    expect(stepFillDelay(2, 3, 1)).toBe(STEP_FILL_STAGGER_MS)
    expect(stepFillDelay(1, 3, 1)).toBe(0)
  })

  it('reports the direction of travel', () => {
    expect(stepDirection(1, 4)).toBe('forward')
    expect(stepDirection(4, 1)).toBe('back')
    expect(stepDirection(2, 2)).toBe('forward')
  })
})
