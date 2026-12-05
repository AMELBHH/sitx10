import { AD_STAGES, AGREEMENT_STEPS } from '~/features/campaigns/types/campaigns.types'
import type {
  AdFilter,
  AdRequestSummary,
  AdStage,
  AdStatus,
  AgreementFilter,
  StageCounts,
  WaitingParty,
} from '~/features/campaigns/types/campaigns.types'

export const stageOf = (status: AdStatus): AdStage | null => {
  switch (status) {
    case 'awaitingInfluencer':
      return 'new'
    case 'influencerReplied':
    case 'clientReviewing':
    case 'clientReplied':
      return 'negotiating'
    case 'agreed':
      return 'awaitingStart'
    case 'rejected':
      return 'rejected'
    default:
      return null
  }
}

export const waitingFor = (status: AdStatus): WaitingParty | null => {
  switch (status) {
    case 'clientReviewing':
      return 'client'
    case 'influencerReplied':
    case 'clientReplied':
      return 'platform'
    default:
      return null
  }
}

export const stageCounts = (items: readonly AdRequestSummary[]): StageCounts => {
  const counts = Object.fromEntries(AD_STAGES.map((stage) => [stage, 0])) as Record<AdStage, number>
  for (const item of items) {
    const stage = stageOf(item.status)
    if (stage !== null) {
      counts[stage] += 1
    }
  }
  return counts
}

const normalize = (text: string) => text.trim().toLocaleLowerCase()

export const matchesSearch = (item: AdRequestSummary, query: string) => {
  const needle = normalize(query)
  return needle === '' || normalize(item.partnerName).includes(needle) || normalize(item.code).includes(needle)
}

export const filterAds = (items: readonly AdRequestSummary[], filter: AdFilter | AgreementFilter, query: string) =>
  items.filter((item) => {
    const stage = stageOf(item.status)
    return stage !== null && (filter === 'all' || stage === filter) && matchesSearch(item, query)
  })

const STEP_BY_STAGE: Partial<Readonly<Record<AdStage, number>>> = {
  awaitingStart: 1,
  awaitingDelivery: 2,
  awaitingPublish: 3,
  completed: AGREEMENT_STEPS.length,
}

export const agreementStepIndex = (stage: AdStage | null) => (stage === null ? 0 : (STEP_BY_STAGE[stage] ?? 0))

const CONTRACT_STAGES: readonly AdStage[] = ['awaitingStart', 'awaitingDelivery', 'awaitingPublish', 'disputed', 'completed']

export const isContractStage = (stage: AdStage | null) => stage !== null && CONTRACT_STAGES.includes(stage)
