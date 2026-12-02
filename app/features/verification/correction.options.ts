import { FINANCIAL_INSTITUTIONS } from '~/core/registration/registration.catalog'
import { institutionLabel } from '~/core/registration/registration.labels'
import { maxActivities, rolesFor, SECTORS } from '~/features/company/company.catalog'
import { activityAreaKey, COMPANY_DOCUMENT_LABELS, companyRoleKey } from '~/features/company/company.labels'
import { WILAYAS } from '~/features/company/wilayas'
import {
  CATEGORIES,
  LANGUAGES,
  MAX_ADDRESS_LANGUAGES,
  MAX_PRIMARY_CATEGORIES,
  MAX_SECONDARY_CATEGORIES,
} from '~/features/influencer-registration/registration.catalog'
import {
  categoryKey,
  DOCUMENT_LABELS,
  ENTITY_TYPE_LABELS,
  languageKey,
} from '~/features/influencer-registration/registration.labels'
import type { CompanyDocumentType } from '~/features/company/types/company.types'
import type { DocumentType } from '~/features/influencer-registration/types/registration.types'

type Translate = (key: string) => string

export type CorrectionOption = { readonly value: string; readonly title: string }

const unique = (values: readonly string[]) => [...new Set(values)]

export type CategoryChoices = { readonly codes: readonly string[]; readonly label: (code: string) => string }

export const correctionChoices = (
  field: string,
  t: Translate,
  arabic: boolean,
  categories: CategoryChoices = { codes: CATEGORIES, label: (code) => t(categoryKey(code)) },
): CorrectionOption[] => {
  switch (field) {
    case 'entityType':
      return Object.entries(ENTITY_TYPE_LABELS).map(([value, key]) => ({ value, title: t(key) }))
    case 'role':
      return unique([...rolesFor('registeredBusiness'), ...rolesFor('individualActivity')]).map((value) => ({
        value,
        title: t(companyRoleKey(value)),
      }))
    case 'accountNameSource':
      return [
        { value: 'company', title: t('companyNameOption') },
        { value: 'branch', title: t('companyBranchOption') },
      ]
    case 'wilaya':
      return WILAYAS.map((wilaya) => ({
        value: wilaya.code,
        title: `${wilaya.code} - ${arabic ? wilaya.arabic : wilaya.latin}`,
      }))
    case 'primaryCategories':
    case 'secondaryCategories':
      return categories.codes.map((value) => ({ value, title: categories.label(value) }))
    case 'addressLanguages':
      return LANGUAGES.map((value) => ({ value, title: t(languageKey(value)) }))
    case 'activityAreas':
      return unique(Object.values(SECTORS).flat()).map((value) => ({ value, title: t(activityAreaKey(value)) }))
    default:
      return []
  }
}

export const correctionMaxChoices = (field: string) => {
  switch (field) {
    case 'primaryCategories':
      return MAX_PRIMARY_CATEGORIES
    case 'secondaryCategories':
      return MAX_SECONDARY_CATEGORIES
    case 'addressLanguages':
      return MAX_ADDRESS_LANGUAGES
    case 'activityAreas':
      return maxActivities('registeredBusiness')
    default:
      return 1
  }
}

const INFLUENCER_DOCUMENTS: readonly DocumentType[] = ['identityFront', 'identityBack', 'passport', 'other']
const COMPANY_DOCUMENTS: readonly CompanyDocumentType[] = [
  'identityFront',
  'identityBack',
  'passport',
  'commercialRegister',
  'taxCertificate',
  'license',
  'other',
]

export const correctionDocumentTypes = (company: boolean, t: Translate): CorrectionOption[] =>
  company
    ? COMPANY_DOCUMENTS.map((value) => ({ value, title: t(COMPANY_DOCUMENT_LABELS[value]) }))
    : INFLUENCER_DOCUMENTS.map((value) => ({ value, title: t(DOCUMENT_LABELS[value]) }))

const INFLUENCER_PROOFS: readonly DocumentType[] = ['ccpCheque', 'bankRib', 'financialProof']
const COMPANY_PROOFS: readonly CompanyDocumentType[] = ['ccpCheque', 'financialProof']

export const correctionProofTypes = (company: boolean, t: Translate): CorrectionOption[] =>
  company
    ? COMPANY_PROOFS.map((value) => ({ value, title: t(COMPANY_DOCUMENT_LABELS[value]) }))
    : INFLUENCER_PROOFS.map((value) => ({ value, title: t(DOCUMENT_LABELS[value]) }))

export const correctionInstitutions = (t: Translate): CorrectionOption[] =>
  FINANCIAL_INSTITUTIONS.map((value) => ({ value, title: institutionLabel(t, value) }))
