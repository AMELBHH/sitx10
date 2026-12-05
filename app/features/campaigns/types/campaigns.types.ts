export const AD_STATUSES = [
  'draft',
  'submitted',
  'awaitingInfluencer',
  'influencerReplied',
  'clientReviewing',
  'clientReplied',
  'agreed',
  'rejected',
  'unknown',
] as const
export type AdStatus = (typeof AD_STATUSES)[number]

export const AD_FORMATS = ['post', 'reel', 'story'] as const
export type AdFormat = (typeof AD_FORMATS)[number]

export const AD_PLATFORMS = ['facebook', 'tiktok', 'x', 'instagram'] as const
export type AdPlatform = (typeof AD_PLATFORMS)[number]

export const ENTRY_MODES = ['template', 'freeText'] as const
export type EntryMode = (typeof ENTRY_MODES)[number]

export const AD_STAGES = [
  'new',
  'negotiating',
  'awaitingStart',
  'awaitingDelivery',
  'awaitingPublish',
  'disputed',
  'completed',
  'rejected',
] as const
export type AdStage = (typeof AD_STAGES)[number]

export const AD_FILTERS = ['all', ...AD_STAGES] as const
export type AdFilter = (typeof AD_FILTERS)[number]

export const AGREEMENT_FILTERS = ['all', 'awaitingStart', 'awaitingDelivery', 'awaitingPublish', 'disputed'] as const
export type AgreementFilter = (typeof AGREEMENT_FILTERS)[number]

export const AGREEMENT_STEPS = ['agreed', 'start', 'delivery', 'publish'] as const
export type AgreementStep = (typeof AGREEMENT_STEPS)[number]

export const WAITING_PARTIES = ['client', 'platform'] as const
export type WaitingParty = (typeof WAITING_PARTIES)[number]

export type AdRequestSummary = {
  readonly id: number
  readonly code: string
  readonly partnerName: string
  readonly status: AdStatus
  readonly entryMode: EntryMode | null
  readonly formats: readonly AdFormat[]
  readonly platforms: readonly AdPlatform[]
  readonly requiresTravel: boolean
  readonly needsPlatformServices: boolean
  readonly budgetAmount: number | null
  readonly currency: string
  readonly publishDeadline: Date | null
  readonly agreedAt: Date | null
}

export type StageCounts = Readonly<Record<AdStage, number>>

export type FilterOption<T extends string = string> = {
  readonly value: T
  readonly label: string
  readonly count: number | null
  readonly highlight: boolean
}

export const CAMPAIGNS_ACTIONS = ['loadAds', 'loadAgreements'] as const
export type CampaignsAction = (typeof CAMPAIGNS_ACTIONS)[number]
