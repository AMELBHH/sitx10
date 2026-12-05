import { describe, expect, it } from 'vitest'
import { formatDate, formatNumber, moneyText } from '~/core/utils/format'

const t = (key: string, named: Record<string, unknown> = {}) => `${key}:${String(named.amount ?? '')}`

describe('format', () => {
  it('keeps Latin digits in Arabic', () => {
    expect(formatNumber(15000.5, 'ar', { maximumFractionDigits: 2 })).toBe('15,000.5')
    expect(formatDate(new Date(2026, 11, 20), 'ar')).toMatch(/20.*12.*2026/)
    expect(formatDate(null, 'ar')).toBe('')
  })

  it('writes dinar amounts with the translated currency', () => {
    expect(moneyText(t, '15000.00', 'DZD', 'ar')).toBe('moneyDzd:15,000')
    expect(moneyText(t, 120, 'EUR', 'en')).toBe('120 EUR')
    expect(moneyText(t, null, 'DZD', 'ar')).toBe('')
    expect(moneyText(t, 'abc', 'DZD', 'ar')).toBe('')
  })
})
