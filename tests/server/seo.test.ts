import { describe, expect, it } from 'vitest'
import { robotsText, sitemapXml } from '../../server/utils/seo'

describe('seo files', () => {
  it('keeps private areas out of search and points to the sitemap', () => {
    const text = robotsText('https://x10.example')
    expect(text).toContain('Disallow: /creator/')
    expect(text).toContain('Disallow: /freelancer/')
    expect(text).not.toContain('Disallow: /signup')
    expect(text).toContain('Sitemap: https://x10.example/sitemap.xml')
    expect(robotsText('')).not.toContain('Sitemap')
  })

  it('lists the public pages with absolute links', () => {
    const xml = sitemapXml('https://x10.example')
    expect(xml).toContain('<loc>https://x10.example/</loc>')
    expect(xml).toContain('<loc>https://x10.example/signup</loc>')
    expect(sitemapXml('')).not.toContain('<loc>')
  })
})
