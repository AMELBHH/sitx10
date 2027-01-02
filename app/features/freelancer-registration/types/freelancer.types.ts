import type { VerificationStatus } from '~/core/enums/verification-status'
import type { DocumentCheck, ScannedFields } from '~/core/registration/registration.types'
import type { CountryShare } from '~/features/influencer-registration/types/registration.types'

export const PROVIDER_TYPES = ['individual', 'team', 'agency'] as const
export type ProviderType = (typeof PROVIDER_TYPES)[number]

export const EXPERIENCE_YEARS = ['underOne', 'oneToThree', 'threeToFive', 'overFive'] as const
export type ExperienceYears = (typeof EXPERIENCE_YEARS)[number]

export const SOCIAL_LINK_PLATFORMS = ['facebook', 'instagram', 'tiktok', 'youtube', 'linkedin'] as const
export type SocialLinkPlatform = (typeof SOCIAL_LINK_PLATFORMS)[number]

export const FREELANCER_DOCUMENT_TYPES = [
  'identityFront',
  'identityBack',
  'passport',
  'legalDocument',
  'ccpCheque',
  'bankRib',
  'financialProof',
  'other',
] as const
export type FreelancerDocumentType = (typeof FREELANCER_DOCUMENT_TYPES)[number]

export const FREELANCER_STEPS = [
  'type',
  'personal',
  'specialties',
  'experience',
  'scope',
  'contact',
  'financial',
  'review',
] as const
export type FreelancerStep = (typeof FREELANCER_STEPS)[number]

export const FREELANCER_ACTIONS = [
  'load',
  'loadDetails',
  'saveSection',
  'uploadPhoto',
  'deletePhoto',
  'addPortfolio',
  'deletePortfolio',
  'addFinancial',
  'deleteFinancial',
  'readFinancial',
  'uploadDocument',
  'deleteDocument',
  'submit',
] as const
export type FreelancerAction = (typeof FREELANCER_ACTIONS)[number]

export type DomainChoice = { readonly domain: string; readonly branches: readonly string[] }

export type SocialLinks = Readonly<Partial<Record<SocialLinkPlatform, string>>>

export type TypeInfo = { readonly kind: 'type'; readonly providerType: ProviderType | null }

export type PersonalInfo = {
  readonly kind: 'personal'
  readonly firstName: string
  readonly lastName: string
  readonly nationalId: string
  readonly birthDate: Date | null
  readonly birthPlace: string
  readonly hasLegalDocument: boolean | null
  readonly wilaya: string
  readonly address: string
}

export type SpecialtiesInfo = { readonly kind: 'specialties'; readonly domains: readonly DomainChoice[] }

export type ExperienceInfo = { readonly kind: 'experience'; readonly experienceYears: ExperienceYears | null }

export type ScopeInfo = {
  readonly kind: 'scope'
  readonly countries: readonly CountryShare[]
  readonly remote: boolean
  readonly bio: string
}

export type ContactInfo = {
  readonly kind: 'contact'
  readonly phone: string
  readonly phoneWhatsapp: boolean | null
  readonly backupPhone: string
  readonly email: string
  readonly socialLinks: SocialLinks
}

export type ConsentInfo = { readonly kind: 'consents'; readonly acceptedTerms: boolean; readonly acceptedPrivacy: boolean }

export type FreelancerSection =
  | TypeInfo
  | PersonalInfo
  | SpecialtiesInfo
  | ExperienceInfo
  | ScopeInfo
  | ContactInfo
  | ConsentInfo

export type FreelancerRegistration = {
  readonly id: number
  readonly isCurrent: boolean
  readonly type: TypeInfo
  readonly personal: PersonalInfo
  readonly specialties: SpecialtiesInfo
  readonly experience: ExperienceInfo
  readonly scope: ScopeInfo
  readonly contact: ContactInfo
  readonly consents: ConsentInfo
  readonly country: string
  readonly displayName: string
  readonly status: VerificationStatus
  readonly profileImageUrl: string | null
  readonly submittedAt: Date | null
  readonly updatedAt: Date | null
}

export type FreelancerDocument = {
  readonly id: number
  readonly type: FreelancerDocumentType
  readonly financialAccountId: number | null
  readonly fileName: string
  readonly check: DocumentCheck
  readonly scanned: ScannedFields
  readonly downloadUrl: string
  readonly createdAt: Date | null
}

export type FreelancerPortfolioItem = {
  readonly id: number
  readonly link: string
  readonly fileName: string
  readonly fileUrl: string | null
}

export type FreelancerUpload = {
  readonly type: FreelancerDocumentType
  readonly file: File
  readonly financialAccountId: number | null
  readonly acceptUnreadable: boolean
}

export type FreelanceBranch = { readonly code: string; readonly labels: Readonly<Record<string, string>> }

export type FreelanceDomain = {
  readonly code: string
  readonly labels: Readonly<Record<string, string>>
  readonly branches: readonly FreelanceBranch[]
}
