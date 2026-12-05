export const NOTICE_KINDS = ['meeting', 'correction', 'dataConfirmed', 'payment', 'general', 'unknown'] as const
export type NoticeKind = (typeof NOTICE_KINDS)[number]

export const PAYMENT_METHODS = ['baridiMob', 'postOffice', 'bankTransfer'] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]

export const PAYMENT_STATUSES = ['submitted', 'approved', 'rejected', 'unknown'] as const
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number]

export const COMPANY_CONTEXT = 'companyProfile'
export const FREELANCER_CONTEXT = 'freelancerRegistration'
export const INFLUENCER_CONTEXT = 'influencerRegistration'

export type VerificationNotice = {
  readonly id: number
  readonly context: string
  readonly contextId: number
  readonly kind: NoticeKind
  readonly text: string
  readonly meetingAt: Date | null
  readonly meetingId: number | null
  readonly callLive: boolean
  readonly field: string | null
}

export type CallCredentials = {
  readonly appId: string
  readonly channel: string
  readonly token: string
  readonly uid: number
}

const JOIN_EARLY_MS = 15 * 60 * 1000
const JOIN_LATE_MS = 3 * 60 * 60 * 1000

export const canJoinCall = (notice: VerificationNotice, now: Date) => {
  const at = notice.meetingAt
  if (notice.meetingId === null || at === null) {
    return false
  }
  const time = now.getTime()
  return time >= at.getTime() - JOIN_EARLY_MS && time <= at.getTime() + JOIN_LATE_MS
}

export type PaymentSettings = {
  readonly influencerFee: string
  readonly companyFee: string
  readonly currency: string
  readonly accountHolder: string
  readonly ccpNumber: string
  readonly ccpKey: string
  readonly rip: string
  readonly instructions: string
}

export type RegistrationPayment = {
  readonly id: number
  readonly context: string
  readonly contextId: number
  readonly amount: string
  readonly currency: string
  readonly method: PaymentMethod | null
  readonly reference: string
  readonly receiptUrl: string | null
  readonly status: PaymentStatus
  readonly rejectReason: string
  readonly createdAt: Date | null
}

export type PaymentTarget = {
  readonly context: string
  readonly contextId: number
}

export type PaymentDraft = {
  readonly target: PaymentTarget
  readonly method: PaymentMethod
  readonly receipt: File
  readonly reference: string
}

export type FieldUnlock = {
  readonly id: number
  readonly context: string
  readonly contextId: number
  readonly field: string
  readonly note: string
  readonly oldValue: unknown
}

export type VerificationOverview = {
  readonly notices: readonly VerificationNotice[]
  readonly payments: readonly RegistrationPayment[]
  readonly unlocks: readonly FieldUnlock[]
}

export type CorrectionKind =
  | 'text'
  | 'multiline'
  | 'number'
  | 'date'
  | 'choice'
  | 'multiChoice'
  | 'languages'
  | 'links'
  | 'photo'
  | 'document'
  | 'socialAccount'
  | 'financialAccount'

const KIND_BY_FIELD: Readonly<Record<string, CorrectionKind>> = {
  deliveryAddress: 'multiline',
  address: 'multiline',
  bio: 'multiline',
  capital: 'number',
  birthDate: 'date',
  entityType: 'choice',
  role: 'choice',
  accountNameSource: 'choice',
  wilaya: 'choice',
  primaryCategories: 'multiChoice',
  secondaryCategories: 'multiChoice',
  addressLanguages: 'multiChoice',
  activityAreas: 'multiChoice',
  contentLanguages: 'languages',
  marketingPages: 'links',
  profileImage: 'photo',
  documents: 'document',
  socialAccounts: 'socialAccount',
  financialAccounts: 'financialAccount',
}

export const correctionKindOf = (field: string): CorrectionKind => KIND_BY_FIELD[field] ?? 'text'

export type CorrectionTarget = {
  readonly context: string
  readonly contextId: number
  readonly field: string
  readonly note: string
  readonly oldValue: unknown
}

export type Correction =
  | { readonly kind: 'value'; readonly value: unknown }
  | { readonly kind: 'photo'; readonly image: File }
  | { readonly kind: 'document'; readonly type: string; readonly file: File }
  | { readonly kind: 'socialAccount'; readonly url: string }
  | {
      readonly kind: 'financialAccount'
      readonly institution: string
      readonly accountNumber: string
      readonly accountKey: string
      readonly proofType: string
      readonly proof: File
    }

export const isCompanyTarget = (target: { readonly context: string }) => target.context === COMPANY_CONTEXT

export const isFreelancerTarget = (target: { readonly context: string }) => target.context === FREELANCER_CONTEXT

export const correctionFor = (overview: VerificationOverview, notice: VerificationNotice): CorrectionTarget | null => {
  if (notice.field === null) {
    return null
  }
  const unlock = overview.unlocks.find(
    (item) => item.field === notice.field && item.context === notice.context && item.contextId === notice.contextId,
  )
  return unlock
    ? { context: unlock.context, contextId: unlock.contextId, field: unlock.field, note: unlock.note, oldValue: unlock.oldValue }
    : null
}

export const VERIFICATION_ACTIONS = ['loadOverview', 'loadSettings', 'submitPayment', 'submitCorrection', 'joinCall'] as const
export type VerificationAction = (typeof VERIFICATION_ACTIONS)[number]

export const feeFor = (settings: PaymentSettings, context: string) =>
  context === COMPANY_CONTEXT ? settings.companyFee : settings.influencerFee

export const pendingPayment = (overview: VerificationOverview) =>
  overview.payments.find((payment) => payment.status === 'submitted') ?? null

export const latestPayment = (overview: VerificationOverview) =>
  overview.payments.reduce<RegistrationPayment | null>(
    (latest, payment) => (latest === null || payment.id > latest.id ? payment : latest),
    null,
  )

export const meetingNotice = (overview: VerificationOverview) =>
  overview.notices.find((notice) => notice.kind === 'meeting' && notice.meetingAt !== null) ?? null
