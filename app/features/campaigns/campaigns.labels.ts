import type { ChipTone } from '~/core/theme/tones'
import type {
  AdFilter,
  AdFormat,
  AdStage,
  AgreementStep,
  EntryMode,
  WaitingParty,
} from '~/features/campaigns/types/campaigns.types'

export const FILTER_LABELS: Readonly<Record<AdFilter, string>> = {
  all: 'all',
  new: 'campaignFilterNew',
  negotiating: 'campaignStageNegotiating',
  awaitingStart: 'campaignStageAwaitingStart',
  awaitingDelivery: 'campaignStageAwaitingDelivery',
  awaitingPublish: 'campaignStageAwaitingPublish',
  disputed: 'campaignFilterDisputed',
  completed: 'campaignStageCompleted',
  rejected: 'campaignFilterRejected',
}

export const STAGE_LABELS: Readonly<Record<AdStage, string>> = {
  new: 'campaignStageNew',
  negotiating: 'campaignStageNegotiating',
  awaitingStart: 'campaignStageAwaitingStart',
  awaitingDelivery: 'campaignStageAwaitingDelivery',
  awaitingPublish: 'campaignStageAwaitingPublish',
  disputed: 'campaignStageDisputed',
  completed: 'campaignStageCompleted',
  rejected: 'adStatusRejected',
}

export const STAGE_TONES: Readonly<Record<AdStage, ChipTone>> = {
  new: 'gold',
  negotiating: 'neutral',
  awaitingStart: 'info',
  awaitingDelivery: 'info',
  awaitingPublish: 'info',
  disputed: 'error',
  completed: 'success',
  rejected: 'error',
}

export const FORMAT_LABELS: Readonly<Record<AdFormat, string>> = {
  post: 'adFormatPost',
  reel: 'adFormatReel',
  story: 'adFormatStory',
}

export const ENTRY_MODE_LABELS: Readonly<Record<EntryMode, string>> = {
  template: 'adEntryTemplate',
  freeText: 'adEntryFreeText',
}

export const WAITING_LABELS: Readonly<Record<WaitingParty, string>> = {
  client: 'adStatusClientReviewing',
  platform: 'campaignWaitingPlatform',
}

export const AGREEMENT_STEP_LABELS: Readonly<Record<AgreementStep, string>> = {
  agreed: 'campaignStepAgreed',
  start: 'campaignStepStart',
  delivery: 'campaignStepDelivery',
  publish: 'campaignStepPublish',
}
