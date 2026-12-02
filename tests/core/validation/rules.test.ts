import { describe, expect, it } from 'vitest'
import { createRules } from '~/core/validation/rules'

const rules = createRules((key) => key)

describe('rules', () => {
  it('requires a value', () => {
    expect(rules.required('  ')).toBe('fieldRequired')
    expect(rules.required('x')).toBe(true)
  })

  it('accepts only web links with a domain', () => {
    expect(rules.url('')).toBe('fieldRequired')
    expect(rules.url('ftp://site.com')).toBe('urlInvalid')
    expect(rules.url('https://localhost')).toBe('urlInvalid')
    expect(rules.url('https://instagram.com/x10')).toBe(true)
  })
})

describe('auth rules', () => {
  it('validate email, phone, name and passwords', () => {
    expect(rules.email('')).toBe('emailRequired')
    expect(rules.email('a@b')).toBe('emailInvalid')
    expect(rules.email('a@b.dz')).toBe(true)
    expect(rules.phone('')).toBe('phoneRequired')
    expect(rules.phone('0451234567')).toBe('phoneInvalid')
    expect(rules.phone('0551 23 45 67')).toBe(true)
    expect(rules.fullName('ab')).toBe('fullNameRequired')
    expect(rules.password('')).toBe('passwordRequired')
    expect(rules.strongPassword('12345678')).toBe('passwordWeak')
    expect(rules.strongPassword('abc12345')).toBe(true)
    expect(rules.sameAs(() => 'abc')('abd')).toBe('passwordsDoNotMatch')
  })
})
