import { describe, expect, it } from 'vitest'
import { themes } from '~/core/theme/themes'

describe('themes', () => {
  it('defines the same color tokens for light and dark', () => {
    expect(Object.keys(themes.light.colors ?? {}).sort()).toEqual(Object.keys(themes.dark.colors ?? {}).sort())
  })

  it('marks only the dark theme as dark', () => {
    expect(themes.light.dark).toBe(false)
    expect(themes.dark.dark).toBe(true)
  })
})
