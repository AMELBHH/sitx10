import type { Audience, DocumentType, LanguageLevel, Shares } from '~/features/influencer-registration/types/registration.types'

export const CATEGORIES = [
  'acting',
  'music',
  'technology',
  'cooking',
  'sports',
  'beauty',
  'health',
  'publicFigures',
  'education',
  'cars',
  'travel',
  'business',
  'agriculture',
  'industry',
  'comedy',
  'realEstate',
  'ecommerce',
] as const
export const MAX_PRIMARY_CATEGORIES = 3
export const MAX_SECONDARY_CATEGORIES = 3

export const LANGUAGES = ['arabic', 'darija', 'amazigh', 'english', 'french', 'other'] as const
export const OTHER_LANGUAGE = 'other'
export const MAX_ADDRESS_LANGUAGES = 5

export const AD_CONTENT_TYPES = [
  'review',
  'testTry',
  'unboxing',
  'tutorial',
  'personalRecommendation',
  'directCta',
  'storytelling',
  'productPlacement',
  'comparison',
  'tipsTricks',
  'polls',
  'dailyVlog',
  'challenges',
  'affiliateLinks',
  'giveaways',
  'inspiringStories',
  'podcast',
  'motivationalPosts',
] as const
export const MAX_AD_CONTENT_TYPES = 4

export const LEVEL_PERCENT: Readonly<Record<LanguageLevel, number>> = { basic: 33, good: 66, advanced: 100 }

export const NATIONAL_ID_LENGTH = 18
export const DEFAULT_COUNTRY = 'DZ'

export const AUDIENCE_REGIONS = [
  'north',
  'northEast',
  'northWest',
  'center',
  'centerEast',
  'centerWest',
  'south',
  'southEast',
  'southWest',
] as const
export const AUDIENCE_GENDERS = ['male', 'female', 'unspecified'] as const
export const AUDIENCE_AGES = ['under18', '18-24', '25-34', '35-44', '45-54', '55+'] as const
export const AUDIENCE_LANGUAGES = ['arabic', 'amazigh', 'english', 'french', 'mixed'] as const
export const AUDIENCE_CONTENT = ['video', 'photo', 'stories', 'live', 'written', 'audio', 'interactive'] as const
export const AUDIENCE_PLATFORMS = ['facebook', 'instagram', 'tiktok', 'youtube', 'snapchat', 'x', 'linkedin', 'telegram', 'other'] as const
export const MAX_TOP_PLATFORMS = 3
export const WEEK_DAYS = ['sat', 'sun', 'mon', 'tue', 'wed', 'thu', 'fri'] as const

export const IDENTITY_DOCUMENTS: readonly DocumentType[] = ['identityFront', 'passport']

export const INSIGHTS_PLATFORMS = ['instagram', 'facebook', 'tiktok', 'youtube'] as const
export const AUDIENCE_DOCUMENT_PLATFORMS = ['facebook', 'instagram', 'tiktok'] as const
export const AUDIENCE_DOCUMENT_EXTENSIONS: Readonly<Record<(typeof AUDIENCE_DOCUMENT_PLATFORMS)[number], readonly string[]>> = {
  facebook: ['pdf', 'csv', 'png', 'jpg', 'jpeg'],
  instagram: ['pdf', 'csv', 'png', 'jpg', 'jpeg'],
  tiktok: ['xlsx', 'csv', 'pdf', 'png', 'jpg', 'jpeg'],
}

export const PORTFOLIO_FILE_RULES = {
  extensions: ['jpg', 'jpeg', 'png', 'webp', 'pdf', 'mp4', 'mov'],
  maxBytes: 50 * 1024 * 1024,
} as const

export const emptyAudience = (): Audience => ({
  countries: [],
  gender: {},
  ages: {},
  languages: {},
  topPlatforms: [],
  activityDays: [],
  fromHour: '',
  toHour: '',
  contentEngagement: [],
})

export const totals100 = (shares: Shares) => {
  const values = Object.values(shares).filter((value) => value > 0)
  if (values.length === 0) {
    return true
  }
  return Math.abs(values.reduce((sum, value) => sum + value, 0) - 100) <= 0.01
}
