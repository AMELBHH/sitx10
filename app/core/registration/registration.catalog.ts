import type { FinancialAccount, ScannedFields } from '~/core/registration/registration.types'

export const FINANCIAL_INSTITUTIONS = [
  'algeriePoste',
  'bna',
  'bea',
  'bdl',
  'badr',
  'cpa',
  'cnep',
  'bnh',
  'agb',
  'societeGenerale',
  'bnpParibas',
  'bankAbc',
  'housingBank',
  'alSalam',
  'alBaraka',
  'fransabank',
  'arabBank',
] as const

export const INSTITUTION_BY_BANK_CODE: Readonly<Record<string, string>> = {
  '007': 'algeriePoste',
  '001': 'bna',
  '002': 'bea',
  '005': 'bdl',
  '003': 'badr',
  '004': 'cpa',
  '011': 'cnep',
  '032': 'agb',
  '021': 'societeGenerale',
  '027': 'bnpParibas',
  '014': 'bankAbc',
  '031': 'housingBank',
  '038': 'alSalam',
  '006': 'alBaraka',
  '035': 'fransabank',
  '026': 'arabBank',
}

export const MAX_SCAN_ATTEMPTS = 3

export const emptyScannedFields = (): ScannedFields => ({
  firstName: '',
  lastName: '',
  idNumber: '',
  nationalId: '',
  birthDate: null,
  birthPlace: '',
})

export const hasScannedIdentity = (fields: ScannedFields) =>
  [fields.firstName, fields.lastName, fields.idNumber, fields.nationalId, fields.birthPlace].some((value) => value !== '')
  || fields.birthDate !== null

export const newFinancialAccount = (accountNumber: string, institutionName = ''): FinancialAccount => ({
  id: 0,
  kind: 'other',
  institutionName,
  accountNumber,
  accountKey: '',
  keyValid: null,
})
