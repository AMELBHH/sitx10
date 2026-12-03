import { fromApi } from '~/core/enums/from-api'
import { missingDocuments } from '~/core/errors/failures'
import type { Failure } from '~/core/errors/failures'
import { freelancerDocumentLabel } from '~/features/freelancer-registration/freelancer.labels'
import { FREELANCER_DOCUMENT_TYPES } from '~/features/freelancer-registration/types/freelancer.types'
import type { FreelancerStep } from '~/features/freelancer-registration/types/freelancer.types'

type Translate = (key: string, named?: Record<string, unknown>) => string

export type SubmitMissing = { readonly label: string; readonly step: FreelancerStep }

const GROUPS: readonly { readonly keys: readonly string[]; readonly label: string; readonly step: FreelancerStep }[] = [
  { keys: ['providerType'], label: 'flStepType', step: 'type' },
  {
    keys: ['firstName', 'lastName', 'nationalId', 'birthDate', 'birthPlace', 'displayName', 'hasLegalDocument', 'wilaya', 'address', 'profileImage'],
    label: 'flStepPersonal',
    step: 'personal',
  },
  { keys: ['domains'], label: 'flStepSpecialties', step: 'specialties' },
  { keys: ['experienceYears'], label: 'flStepExperience', step: 'experience' },
  { keys: ['serviceArea', 'bio'], label: 'flStepScope', step: 'scope' },
  { keys: ['phone', 'email', 'backupPhone', 'socialLinks'], label: 'regStepContact', step: 'contact' },
  { keys: ['financialAccounts'], label: 'regStepFinancial', step: 'financial' },
  { keys: ['acceptedTerms', 'acceptedPrivacy'], label: 'acceptAllConsents', step: 'review' },
]

export const submitMissingFrom = (t: Translate, failure: Failure): SubmitMissing[] => {
  if (failure.kind !== 'validation') {
    return []
  }
  const has = (keys: readonly string[]) => keys.some((key) => key in failure.details)
  return [
    ...missingDocuments(failure).map((name) => ({
      label: t('missingDocumentsWarning', {
        documents: t(freelancerDocumentLabel(fromApi(FREELANCER_DOCUMENT_TYPES, name, 'other'))),
      }),
      step: 'personal' as const,
    })),
    ...GROUPS.filter((group) => has(group.keys)).map((group) => ({ label: t(group.label), step: group.step })),
  ]
}
