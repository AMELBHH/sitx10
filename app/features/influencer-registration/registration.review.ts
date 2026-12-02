import { fromApi } from '~/core/enums/from-api'
import { missingDocuments } from '~/core/errors/failures'
import type { Failure } from '~/core/errors/failures'
import { DOCUMENT_LABELS } from '~/features/influencer-registration/registration.labels'
import { DOCUMENT_TYPES } from '~/features/influencer-registration/types/registration.types'
import type { RegistrationStep } from '~/features/influencer-registration/types/registration.types'

type Translate = (key: string, named?: Record<string, unknown>) => string

export type SubmitMissing = { readonly label: string; readonly step: RegistrationStep }

const GROUPS: readonly { readonly keys: readonly string[]; readonly label: string; readonly step: RegistrationStep }[] = [
  {
    keys: ['displayName', 'primaryCategories', 'contentLanguages', 'addressLanguages', 'profileImage'],
    label: 'regStepProfile',
    step: 'profile',
  },
  { keys: ['phone', 'whatsapp', 'email', 'backupPhone'], label: 'regStepContact', step: 'contact' },
  { keys: ['socialAccounts'], label: 'socialAccountsEmpty', step: 'accounts' },
  { keys: ['financialAccounts'], label: 'regStepFinancial', step: 'financial' },
  { keys: ['acceptedTerms', 'acceptedPrivacy'], label: 'acceptAllConsents', step: 'review' },
]

const PERSONAL_KEYS = ['firstName', 'lastName', 'nationalId', 'birthDate', 'birthPlace', 'entityType']

export const submitMissingFrom = (t: Translate, failure: Failure): SubmitMissing[] => {
  if (failure.kind !== 'validation') {
    return []
  }
  const has = (keys: readonly string[]) => keys.some((key) => key in failure.details)
  return [
    ...(has(PERSONAL_KEYS) ? [{ label: t('regStepPersonal'), step: 'personal' as const }] : []),
    ...missingDocuments(failure).map((name) => ({
      label: t('missingDocumentsWarning', { documents: t(DOCUMENT_LABELS[fromApi(DOCUMENT_TYPES, name, 'other')]) }),
      step: 'personal' as const,
    })),
    ...GROUPS.filter((group) => has(group.keys)).map((group) => ({ label: t(group.label), step: group.step })),
  ]
}
