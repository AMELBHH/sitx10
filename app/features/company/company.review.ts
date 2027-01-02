import { fromApi } from '~/core/enums/from-api'
import { missingDocuments } from '~/core/errors/failures'
import type { Failure } from '~/core/errors/failures'
import { BUSINESS_DOCUMENTS, IDENTITY_DOCUMENTS } from '~/features/company/company.catalog'
import { COMPANY_DOCUMENT_LABELS } from '~/features/company/company.labels'
import { COMPANY_DOCUMENT_TYPES } from '~/features/company/types/company.types'
import type { CompanyDocumentType, CompanyStep } from '~/features/company/types/company.types'

type Translate = (key: string, named?: Record<string, unknown>) => string

export type MissingItem = { readonly label: string; readonly step: CompanyStep }

const SECTION_FIELDS: readonly { readonly keys: readonly string[]; readonly label: string; readonly step: CompanyStep }[] = [
  { keys: ['accountName', 'companyName', 'branch', 'wilaya', 'address', 'registrationNumber', 'ns', 'nif'], label: 'companyStepBusiness', step: 'business' },
  { keys: ['bio', 'activityAreas', 'activityOther', 'profileImage'], label: 'companyStepPresence', step: 'presence' },
  { keys: ['phone', 'whatsapp', 'phone2', 'email', 'officialEmail'], label: 'companyStepContact', step: 'contact' },
  { keys: ['financialAccounts'], label: 'regStepFinancial', step: 'finish' },
  { keys: ['acceptedTerms', 'acceptedPrivacy'], label: 'acceptAllConsents', step: 'review' },
]

const documentStep = (type: CompanyDocumentType): CompanyStep => {
  if (IDENTITY_DOCUMENTS.includes(type)) {
    return 'personal'
  }
  return BUSINESS_DOCUMENTS.includes(type) ? 'business' : 'finish'
}

export const missingFrom = (t: Translate, failure: Failure): MissingItem[] => {
  if (failure.kind !== 'validation') {
    return []
  }
  const has = (keys: readonly string[]) => keys.some((key) => key in failure.details)
  const documents = missingDocuments(failure).map((name) => fromApi(COMPANY_DOCUMENT_TYPES, name, 'other'))
  const sections = SECTION_FIELDS.filter((section) => has(section.keys)).map((section) => ({
    label: t(section.label),
    step: section.step,
  }))
  return [
    ...(has(['businessType']) ? [{ label: t('companyStepType'), step: 'type' as const }] : []),
    ...(has(['firstName', 'lastName', 'nationalId', 'birthDate', 'role', 'roleOther'])
      ? [{ label: t('companyStepPersonal'), step: 'personal' as const }]
      : []),
    ...documents.map((type) => ({
      label: t('missingDocumentsWarning', { documents: t(COMPANY_DOCUMENT_LABELS[type]) }),
      step: documentStep(type),
    })),
    ...sections,
  ]
}
