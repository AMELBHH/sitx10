import type { SocialPlatform } from '~/core/registration/registration.types'
import type { MarketingPage } from '~/features/company/types/company.types'

export const LINK_ONLY: readonly SocialPlatform[] = ['website', 'blog', 'other']

const HOSTS: Readonly<Record<string, SocialPlatform>> = {
  'facebook.com': 'facebook',
  'fb.com': 'facebook',
  'instagram.com': 'instagram',
  'tiktok.com': 'tiktok',
  'youtube.com': 'youtube',
  'youtu.be': 'youtube',
  'snapchat.com': 'snapchat',
  'x.com': 'x',
  'twitter.com': 'x',
  'linkedin.com': 'linkedin',
  't.me': 'telegram',
}

export const normalizeUrl = (raw: string) => {
  const text = raw.trim()
  if (text === '') {
    return text
  }
  return /^https?:\/\//i.test(text) ? text : `https://${text}`
}

export const hostOf = (url: string) => {
  try {
    return new URL(url).hostname
  }
  catch {
    return ''
  }
}

export const isPageUrl = (url: string) => hostOf(url).includes('.')

export const guessPage = (url: string): MarketingPage => {
  const host = hostOf(url).toLowerCase().replace(/^(www|m|web|business)\./, '')
  const match = Object.entries(HOSTS).find(([key]) => host === key || host.endsWith(`.${key}`))
  return { url, platform: match?.[1] ?? 'website', username: '', accountName: '', followers: null }
}

export const withDetails = (page: MarketingPage, details: { accountName: string | null; followers: number | null }): MarketingPage => ({
  ...page,
  accountName: details.accountName ?? page.accountName,
  followers: details.followers ?? page.followers,
})
