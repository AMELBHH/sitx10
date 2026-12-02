import { describe, expect, it } from 'vitest'
import { acceptOf, FILE_RULES } from '~/core/utils/file-rules'
import { isFullPercent, percentOf, percentText } from '~/core/utils/percent'
import { ltr, req } from '~/core/utils/text'

describe('text helpers', () => {
  it('wraps text for bidi and marks required labels', () => {
    expect(ltr('40%')).toBe('⁦40%⁩')
    expect(req('Email')).toBe('Email *')
  })
})

describe('percent helpers', () => {
  it('parses and formats percentages', () => {
    expect(percentOf('35')).toBe(35)
    expect(percentOf('')).toBe(0)
    expect(percentText(40)).toBe('40')
    expect(percentText(12.5)).toBe('12.5')
    expect(isFullPercent(99.995)).toBe(true)
    expect(isFullPercent(90)).toBe(false)
  })
})

describe('acceptOf', () => {
  it('builds the input accept list', () => {
    expect(acceptOf(FILE_RULES.documents)).toBe('.jpg,.jpeg,.png,.pdf')
  })
})
