import { COMPANY_DOCUMENT_LABELS, documentReviewLabel } from '~/features/company/company.labels'
import type { CompanyDocument, CompanyDocumentType } from '~/features/company/types/company.types'

type Translate = (key: string, named?: Record<string, unknown>) => string

export const companyDocumentStatus = (t: Translate, document: CompanyDocument | null) => {
  if (document === null) {
    return t('documentsSubtitle')
  }
  if (document.review !== 'pending') {
    return documentReviewLabel(t, document)
  }
  if (document.check === 'needsManualReview') {
    return t('regNeedsReview')
  }
  if (document.check === 'passed') {
    return `${t('regDocChecked')} · ${t('docReviewPending')}`
  }
  if (document.description !== '') {
    return `${document.description} · ${t('docReviewPending')}`
  }
  return t('docReviewPending')
}

export const companyDocumentColor = (document: CompanyDocument | null, highlightMissing = false) => {
  if (document === null) {
    return highlightMissing ? 'error' : undefined
  }
  return document.review === 'rejected' ? 'error' : 'success'
}

export const identityTypesFor = (kind: 'idCard' | 'passport'): readonly CompanyDocumentType[] =>
  kind === 'idCard' ? ['identityFront'] : ['passport']

export const companyDocumentLabel = (type: CompanyDocumentType) => COMPANY_DOCUMENT_LABELS[type]
