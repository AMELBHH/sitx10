export const PUBLIC_PATHS = ['/', '/onboarding', '/login', '/signup', '/legal'] as const

export const PRIVATE_PATHS = [
  '/creator/',
  '/advertiser/',
  '/freelancer/',
  '/influencer-registration',
  '/company-registration',
  '/freelancer-registration',
  '/verification/',
  '/support',
  '/verify-otp',
  '/account-type',
  '/forgot-password',
  '/choose-language',
] as const

export const robotsText = (siteUrl: string) =>
  [
    'User-agent: *',
    'Allow: /',
    ...PRIVATE_PATHS.map((path) => `Disallow: ${path}`),
    ...(siteUrl ? [`Sitemap: ${siteUrl}/sitemap.xml`] : []),
  ].join('\n') + '\n'

export const sitemapXml = (siteUrl: string) =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...(siteUrl ? PUBLIC_PATHS.map((path) => `  <url><loc>${siteUrl}${path}</loc></url>`) : []),
    '</urlset>',
  ].join('\n') + '\n'
