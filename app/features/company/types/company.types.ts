import type { VerificationStatus } from '~/core/enums/verification-status'
import type { DocumentCheck, FinancialAccount, ScannedFields, SocialPlatform } from '~/core/registration/registration.types'

export const BUSINESS_TYPES = ['registeredBusiness', 'individualActivity'] as const
export type BusinessType = (typeof BUSINESS_TYPES)[number]

export const ACCOUNT_NAME_SOURCES = ['company', 'branch'] as const
export type AccountNameSource = (typeof ACCOUNT_NAME_SOURCES)[number]

export const COMPANY_DOCUMENT_TYPES = [
  'identityFront',
  'identityBack',
  'passport',
  'ccpCheque',
  'financialProof',
  'commercialRegister',
  'taxCertificate',
  'license',
  'other',
] as const
export type CompanyDocumentType = (typeof COMPANY_DOCUMENT_TYPES)[number]

export const DOCUMENT_REVIEWS = ['pending', 'accepted', 'rejected'] as const
export type DocumentReview = (typeof DOCUMENT_REVIEWS)[number]

export const COMPANY_STEPS = ['type', 'personal', 'business', 'presence', 'contact', 'finish', 'review'] as const
export type CompanyStep = (typeof COMPANY_STEPS)[number]

export const COMPANY_ACTIONS = [
  'load',
  'loadDetails',
  'saveType',
  'saveSection',
  'uploadPhoto',
  'deletePhoto',
  'uploadDocument',
  'deleteDocument',
  'addFinancial',
  'deleteFinancial',
  'readFinancial',
  'readMarketing',
  'submit',
] as const
export type CompanyAction = (typeof COMPANY_ACTIONS)[number]

export type CompanyPersonal = {
  readonly kind: 'personal'
  readonly firstName: string
  readonly lastName: string
  readonly nationalId: string
  readonly birthDate: Date | null
  readonly role: string
  readonly roleOther: string
}

export type CompanyBusiness = {
  readonly kind: 'business'
  readonly accountName: string
  readonly companyName: string
  readonly branch: string
  readonly accountNameSource: AccountNameSource
  readonly wilaya: string
  readonly address: string
  readonly registrationNumber: string
  readonly ns: string
  readonly nif: string
  readonly capital: number | null
}

export type MarketingPage = {
  readonly url: string
  readonly platform: SocialPlatform
  readonly username: string
  readonly accountName: string
  readonly followers: number | null
}

export type CompanyPresence = {
  readonly kind: 'presence'
  readonly bio: string
  readonly activityAreas: readonly string[]
  readonly activityOther: string
  readonly marketingPages: readonly MarketingPage[]
}

export type CompanyContact = {
  readonly kind: 'contact'
  readonly accountPhoneWhatsapp: boolean | null
  readonly phone: string
  readonly phoneWhatsapp: boolean | null
  readonly whatsapp: string
  readonly phone2: string
  readonly email: string
  readonly officialEmail: string
}

export type CompanyConsents = {
  readonly kind: 'consents'
  readonly acceptedTerms: boolean
  readonly acceptedPrivacy: boolean
}

export type CompanySection = CompanyPersonal | CompanyBusiness | CompanyPresence | CompanyContact | CompanyConsents

export type CompanyProfile = {
  readonly id: number
  readonly businessType: BusinessType | null
  readonly personal: CompanyPersonal
  readonly business: CompanyBusiness
  readonly presence: CompanyPresence
  readonly contact: CompanyContact
  readonly consents: CompanyConsents
  readonly displayName: string
  readonly profileImageUrl: string | null
  readonly status: VerificationStatus
  readonly submittedAt: Date | null
  readonly updatedAt: Date | null
}

export type ScannedBusiness = {
  readonly registrationNumber: string
  readonly companyName: string
  readonly address: string
  readonly wilaya: string
  readonly capital: number | null
  readonly ns: string
  readonly nif: string
  readonly title: string
}

export type CompanyDocument = {
  readonly id: number
  readonly type: CompanyDocumentType
  readonly fileName: string
  readonly description: string
  readonly financialAccountId: number | null
  readonly check: DocumentCheck
  readonly scanned: ScannedFields
  readonly business: ScannedBusiness
  readonly review: DocumentReview
  readonly reviewReason: string
  readonly downloadUrl: string
}

export type CompanyBundle = {
  readonly profile: CompanyProfile | null
  readonly documents: readonly CompanyDocument[]
  readonly financialAccounts: readonly FinancialAccount[]
}

export type CompanyDetails = Pick<CompanyBundle, 'documents' | 'financialAccounts'>

export type CompanyUpload = {
  readonly type: CompanyDocumentType
  readonly file: File
  readonly financialAccountId: number | null
  readonly description: string
  readonly acceptUnreadable: boolean
}
