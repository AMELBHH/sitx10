import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const load = (code: string): Record<string, string> =>
  JSON.parse(readFileSync(resolve(process.cwd(), 'i18n/locales', `${code}.json`), 'utf-8'))

const placeholders = (text: string) => [...new Set(text.match(/\{\w+\}/g) ?? [])].sort()

const ar = load('ar')
const others = { en: load('en'), fr: load('fr') }

describe('locales', () => {
  it('have the same keys as the Arabic template', () => {
    for (const messages of Object.values(others)) {
      expect(Object.keys(messages).sort()).toEqual(Object.keys(ar).sort())
    }
  })

  it('keep the static page head texts free of message syntax', () => {
    for (const messages of [ar, ...Object.values(others)]) {
      for (const key of ['appName', 'seoTitle', 'seoDescription', 'seoImageAlt']) {
        expect(messages[key], key).toMatch(/^[^|@{}]+$/)
      }
    }
  })

  it('title the personal step of every role for the account registrant', () => {
    for (const key of ['regStepPersonal', 'companyStepPersonal', 'flStepPersonal']) {
      expect(ar[key], key).toBe('المعلومات الشخصية لمسجل الحساب')
    }
  })

  it('use the same placeholders as the Arabic template', () => {
    for (const messages of Object.values(others)) {
      for (const [key, value] of Object.entries(ar)) {
        expect(placeholders(messages[key] ?? ''), key).toEqual(placeholders(value))
      }
    }
  })
})
