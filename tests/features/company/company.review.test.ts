import { describe, expect, it } from 'vitest'
import { networkFailure, validationFailure } from '~/core/errors/failures'
import { missingFrom } from '~/features/company/company.review'

const t = (key: string, named?: Record<string, unknown>) => (named ? `${key}(${Object.values(named).join(',')})` : key)

describe('missingFrom', () => {
  it('maps missing fields and documents to the steps that fix them', () => {
    const failure = validationFailure({
      firstName: ['required'],
      documents: { missing: ['passport', 'commercialRegister', 'financialProof'] },
      activityAreas: ['required'],
      phone: ['required'],
      financialAccounts: ['required'],
      acceptedTerms: ['required'],
    })

    expect(missingFrom(t, failure)).toEqual([
      { label: 'companyStepPersonal', step: 'personal' },
      { label: 'missingDocumentsWarning(docPassport)', step: 'personal' },
      { label: 'missingDocumentsWarning(docCommercialRegister)', step: 'business' },
      { label: 'missingDocumentsWarning(docFinancialProof)', step: 'finish' },
      { label: 'companyStepPresence', step: 'presence' },
      { label: 'companyStepContact', step: 'contact' },
      { label: 'regStepFinancial', step: 'finish' },
      { label: 'acceptAllConsents', step: 'review' },
    ])
  })

  it('sends a missing national ID back to the personal step', () => {
    expect(missingFrom(t, validationFailure({ nationalId: ['required'] }))).toEqual([
      { label: 'companyStepPersonal', step: 'personal' },
    ])
  })

  it('returns nothing for other failures', () => {
    expect(missingFrom(t, networkFailure())).toEqual([])
    expect(missingFrom(t, validationFailure({ unknown: ['x'] }))).toEqual([])
  })
})
