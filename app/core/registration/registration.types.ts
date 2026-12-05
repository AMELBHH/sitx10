export const SOCIAL_PLATFORMS = [
  'facebook',
  'instagram',
  'tiktok',
  'youtube',
  'snapchat',
  'x',
  'linkedin',
  'telegram',
  'website',
  'blog',
  'other',
] as const
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number]

export const DOCUMENT_CHECKS = ['notChecked', 'passed', 'needsManualReview'] as const
export type DocumentCheck = (typeof DOCUMENT_CHECKS)[number]

export const FINANCIAL_KINDS = ['ccp', 'bank', 'other'] as const
export type FinancialKind = (typeof FINANCIAL_KINDS)[number]

export const IDENTITY_KINDS = ['idCard', 'passport'] as const
export type IdentityKind = (typeof IDENTITY_KINDS)[number]

export type FinancialAccount = {
  readonly id: number
  readonly kind: FinancialKind
  readonly institutionName: string
  readonly accountNumber: string
  readonly accountKey: string
  readonly keyValid: boolean | null
}

export type ScannedFields = {
  readonly firstName: string
  readonly lastName: string
  readonly idNumber: string
  readonly nationalId: string
  readonly birthDate: Date | null
  readonly birthPlace: string
}

export const STEP_STATES = ['done', 'accent', 'open', 'locked'] as const
export type StepState = (typeof STEP_STATES)[number]

export type StepSegment = {
  readonly key: string
  readonly label: string
  readonly state: StepState
}
