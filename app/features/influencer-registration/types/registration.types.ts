import type { VerificationStatus } from '~/core/enums/verification-status'
import type { DocumentCheck, FinancialAccount, ScannedFields, SocialPlatform } from '~/core/registration/registration.types'

export const ENTITY_TYPES = ['natural', 'legal'] as const
export type EntityType = (typeof ENTITY_TYPES)[number]

export const LANGUAGE_LEVELS = ['basic', 'good', 'advanced'] as const
export type LanguageLevel = (typeof LANGUAGE_LEVELS)[number]

export const SOCIAL_SOURCES = ['auto', 'manual', 'screenshot'] as const
export type SocialSource = (typeof SOCIAL_SOURCES)[number]

export const FACEBOOK_ACCOUNT_TYPES = ['profile', 'page'] as const
export type FacebookAccountType = (typeof FACEBOOK_ACCOUNT_TYPES)[number]

export const DOCUMENT_TYPES = [
  'identityFront',
  'identityBack',
  'passport',
  'ccpCheque',
  'bankRib',
  'financialProof',
  'other',
] as const
export type DocumentType = (typeof DOCUMENT_TYPES)[number]

export const MEETING_STATUSES = ['scheduled', 'completed', 'noShow', 'cancelled', 'unknown'] as const
export type MeetingStatus = (typeof MEETING_STATUSES)[number]

export const REGISTRATION_STEPS = ['personal', 'profile', 'contact', 'accounts', 'optional', 'financial', 'review'] as const
export type RegistrationStep = (typeof REGISTRATION_STEPS)[number]

export const REGISTRATION_ACTIONS = [
  'load',
  'loadDetails',
  'saveSection',
  'addSocial',
  'updateSocial',
  'refreshSocial',
  'deleteSocial',
  'linkSocial',
  'addPortfolio',
  'deletePortfolio',
  'uploadPhoto',
  'deletePhoto',
  'addFinancial',
  'deleteFinancial',
  'uploadDocument',
  'deleteDocument',
  'socialScreenshot',
  'readFinancial',
  'scanAudience',
  'submit',
] as const
export type RegistrationAction = (typeof REGISTRATION_ACTIONS)[number]

export type Shares = Readonly<Record<string, number>>

export type PersonalInfo = {
  readonly kind: 'personal'
  readonly firstName: string
  readonly lastName: string
  readonly nationalId: string
  readonly birthDate: Date | null
  readonly birthPlace: string
  readonly entityType: EntityType | null
}

export type ContentLanguage = {
  readonly code: string
  readonly level: LanguageLevel
  readonly name: string
}

export type ProfileInfo = {
  readonly kind: 'profile'
  readonly displayName: string
  readonly primaryCategories: readonly string[]
  readonly secondaryCategories: readonly string[]
  readonly contentLanguages: readonly ContentLanguage[]
  readonly addressLanguages: readonly string[]
}

export type ContactInfo = {
  readonly kind: 'contact'
  readonly phone: string
  readonly phoneWhatsapp: boolean | null
  readonly whatsapp: string
  readonly email: string
  readonly managerPhone: string
  readonly managerPhoneWhatsapp: boolean | null
  readonly managerEmail: string
  readonly backupPhone: string
  readonly deliveryAddress: string
}

export type ConsentInfo = {
  readonly kind: 'consents'
  readonly acceptedTerms: boolean
  readonly acceptedPrivacy: boolean
}

export type CountryShare = {
  readonly country: string
  readonly percent: number
  readonly regions: Shares
}

export type Audience = {
  readonly countries: readonly CountryShare[]
  readonly gender: Shares
  readonly ages: Shares
  readonly languages: Shares
  readonly topPlatforms: readonly string[]
  readonly activityDays: readonly string[]
  readonly fromHour: string
  readonly toHour: string
  readonly contentEngagement: readonly string[]
}

export type OptionalInfo = {
  readonly kind: 'optional'
  readonly bio: string
  readonly audience: Audience
  readonly contentTypes: readonly string[]
}

export type RegistrationSection = PersonalInfo | ProfileInfo | ContactInfo | OptionalInfo | ConsentInfo

export type Registration = {
  readonly id: number
  readonly isCurrent: boolean
  readonly personal: PersonalInfo
  readonly profile: ProfileInfo
  readonly contact: ContactInfo
  readonly optional: OptionalInfo
  readonly consents: ConsentInfo
  readonly country: string
  readonly status: VerificationStatus
  readonly profileImageUrl: string | null
  readonly submittedAt: Date | null
  readonly updatedAt: Date | null
}

export type AudienceShare = {
  readonly key: string
  readonly percent: number
}

export type PlatformAudience = {
  readonly countries: readonly { readonly country: string; readonly percent: number }[]
  readonly cities: readonly { readonly name: string; readonly percent: number }[]
  readonly gender: readonly AudienceShare[]
  readonly ages: readonly AudienceShare[]
}

export type LinkingOptions = {
  readonly enabled: boolean
  readonly platforms: readonly SocialPlatform[]
}

export type SocialAccount = {
  readonly id: number
  readonly platform: SocialPlatform
  readonly facebookAccountType: FacebookAccountType | null
  readonly url: string
  readonly accountName: string
  readonly username: string
  readonly followers: number
  readonly avatarUrl: string
  readonly source: SocialSource
  readonly lastSyncedAt: Date | null
  readonly verified: boolean
  readonly hasScreenshot: boolean
  readonly linked: boolean
  readonly audience: PlatformAudience | null
}

export type PortfolioItem = {
  readonly id: number
  readonly title: string
  readonly description: string
  readonly link: string
  readonly fileName: string
  readonly fileUrl: string | null
}

export type RegistrationDocument = {
  readonly id: number
  readonly type: DocumentType
  readonly financialAccountId: number | null
  readonly fileName: string
  readonly verified: boolean
  readonly check: DocumentCheck
  readonly scanned: ScannedFields
  readonly downloadUrl: string
  readonly createdAt: Date | null
}

export type VerificationMeeting = {
  readonly id: number
  readonly contextId: number
  readonly scheduledAt: Date
  readonly status: MeetingStatus
}

export type RegistrationBundle = {
  readonly registration: Registration | null
  readonly socialAccounts: readonly SocialAccount[]
  readonly portfolio: readonly PortfolioItem[]
  readonly financialAccounts: readonly FinancialAccount[]
  readonly documents: readonly RegistrationDocument[]
  readonly meeting: VerificationMeeting | null
}

export type RegistrationDetails = Pick<RegistrationBundle, 'socialAccounts' | 'financialAccounts' | 'documents'>

export type RegistrationUpload = {
  readonly type: DocumentType
  readonly file: File
  readonly financialAccountId: number | null
  readonly acceptUnreadable: boolean
}

export type PortfolioDraft = {
  readonly title: string
  readonly description: string
  readonly link: string
}
