import type { BusinessType, CompanyDocument, CompanyDocumentType, CompanyStep } from '~/features/company/types/company.types'

const capitalize = (id: string) => `${id.charAt(0).toUpperCase()}${id.slice(1)}`

export const COMPANY_STEP_LABELS: Readonly<Record<CompanyStep, string>> = {
  type: 'companyStepType',
  personal: 'companyStepPersonal',
  business: 'companyStepBusiness',
  presence: 'companyStepPresence',
  contact: 'companyStepContact',
  finish: 'companyStepFinish',
  review: 'regStepReview',
}

export const BUSINESS_TYPE_LABELS: Readonly<Record<BusinessType, { title: string; description: string }>> = {
  registeredBusiness: { title: 'businessRegistered', description: 'businessRegisteredDesc' },
  individualActivity: { title: 'businessIndividual', description: 'businessIndividualDesc' },
}

export const COMPANY_DOCUMENT_LABELS: Readonly<Record<CompanyDocumentType, string>> = {
  identityFront: 'docIdentityFront',
  identityBack: 'docIdentityBack',
  passport: 'docPassport',
  ccpCheque: 'docCcpCheque',
  financialProof: 'docFinancialProof',
  commercialRegister: 'docCommercialRegister',
  taxCertificate: 'docTaxCertificate',
  license: 'docLicense',
  other: 'docOther',
}

export const activitySectorKey = (id: string) => `bizSector${capitalize(id)}`

export const activityAreaKey = (id: string) => `bizActivity${capitalize(id)}`

export const companyRoleKey = (id: string) => `companyRole${capitalize(id)}`

type Translate = (key: string, named?: Record<string, unknown>) => string

export const companyDocumentList = (t: Translate, types: readonly CompanyDocumentType[]) =>
  types.map((type) => t(COMPANY_DOCUMENT_LABELS[type])).join(t('listSeparator'))

export const documentReviewLabel = (t: Translate, document: CompanyDocument) => {
  switch (document.review) {
    case 'pending':
      return t('docReviewPending')
    case 'accepted':
      return t('docReviewAccepted')
    case 'rejected':
      return t('docReviewRejected', { reason: document.reviewReason })
  }
}
