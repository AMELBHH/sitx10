import { describe, expect, it } from 'vitest'
import { institutionLabel, platformLabel } from '~/core/registration/registration.labels'
import { guessPage, isPageUrl, normalizeUrl, withDetails } from '~/features/company/marketing-pages'

const t = (key: string) => `t:${key}`

describe('marketing pages', () => {
  it('normalizes links and checks the host', () => {
    expect(normalizeUrl('  instagram.com/x10 ')).toBe('https://instagram.com/x10')
    expect(normalizeUrl('HTTP://site.dz')).toBe('HTTP://site.dz')
    expect(normalizeUrl('   ')).toBe('')
    expect(isPageUrl('https://site.dz')).toBe(true)
    expect(isPageUrl('https://localhost')).toBe(false)
    expect(isPageUrl('nope')).toBe(false)
  })

  it('guesses the platform from the host', () => {
    expect(guessPage('https://www.instagram.com/x10').platform).toBe('instagram')
    expect(guessPage('https://m.facebook.com/x10').platform).toBe('facebook')
    expect(guessPage('https://youtu.be/abc').platform).toBe('youtube')
    expect(guessPage('https://twitter.com/x10').platform).toBe('x')
    expect(guessPage('https://t.me/x10').platform).toBe('telegram')
    expect(guessPage('https://shop.dz').platform).toBe('website')
    expect(guessPage('https://notinstagram.com').platform).toBe('website')
  })

  it('keeps old details when the screenshot misses some', () => {
    const page = { ...guessPage('https://instagram.com/x10'), accountName: 'X10', followers: 5 }
    expect(withDetails(page, { accountName: null, followers: 1200 })).toMatchObject({ accountName: 'X10', followers: 1200 })
    expect(withDetails(page, { accountName: 'New', followers: null })).toMatchObject({ accountName: 'New', followers: 5 })
  })
})

describe('registration labels', () => {
  it('names platforms and institutions', () => {
    expect(platformLabel(t, 'tiktok')).toBe('TikTok')
    expect(platformLabel(t, 'website')).toBe('t:platformWebsite')
    expect(institutionLabel(t, 'algeriePoste')).toBe('t:instAlgeriePoste')
    expect(institutionLabel(t, 'societeGenerale')).toBe('t:instSocieteGenerale')
    expect(institutionLabel(t, 'unknownBank')).toBe('unknownBank')
  })
})
