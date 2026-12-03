import type {
  ExperienceYears,
  FreelancerDocumentType,
  FreelancerStep,
  ProviderType,
  SocialLinkPlatform,
} from '~/features/freelancer-registration/types/freelancer.types'
import { DOCUMENT_LABELS } from '~/features/influencer-registration/registration.labels'

type Translate = (key: string, named?: Record<string, unknown>) => string

export const FREELANCER_STEP_LABELS: Readonly<Record<FreelancerStep, string>> = {
  type: 'flStepType',
  personal: 'flStepPersonal',
  specialties: 'flStepSpecialties',
  experience: 'flStepExperience',
  scope: 'flStepScope',
  contact: 'regStepContact',
  financial: 'regStepFinancial',
  review: 'regStepReview',
}

export const PROVIDER_TYPE_LABELS: Readonly<Record<ProviderType, string>> = {
  individual: 'flTypeIndividual',
  team: 'flTypeTeam',
  agency: 'flTypeAgency',
}

export const EXPERIENCE_LABELS: Readonly<Record<ExperienceYears, string>> = {
  underOne: 'flExperienceUnderOne',
  oneToThree: 'flExperienceOneToThree',
  threeToFive: 'flExperienceThreeToFive',
  overFive: 'flExperienceOverFive',
}

export const SOCIAL_LINK_LABELS: Readonly<Record<SocialLinkPlatform, string>> = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  linkedin: 'LinkedIn',
}

export const freelancerDocumentLabel = (type: FreelancerDocumentType) =>
  type === 'legalDocument' ? 'flLegalDocument' : DOCUMENT_LABELS[type]

export const freelancerDocumentList = (t: Translate, types: readonly FreelancerDocumentType[]) =>
  types.map((type) => t(freelancerDocumentLabel(type))).join(t('listSeparator'))
