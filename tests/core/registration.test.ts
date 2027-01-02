import { describe, expect, it } from 'vitest'
import { cleanAccountNumber, checkUpload } from '~/core/registration/registration.cleaning'
import { financialAccountSchema, institutionAccountSchema, listOf, scannedFieldsSchema } from '~/core/registration/registration.schemas'
import { FILE_RULES } from '~/core/utils/file-rules'

describe('shared registration data', () => {
  it('parses lists, accounts and scanned fields', () => {
    expect(listOf(financialAccountSchema).parse({ results: [{ id: 1, kind: 'ccp', accountNumber: '12' }] })[0]).toMatchObject({
      kind: 'ccp',
      accountNumber: '12',
      keyValid: null,
    })
    expect(institutionAccountSchema.parse({ institution: 'bna', accountNumber: '9' })).toMatchObject({ institutionName: 'bna' })
    expect(scannedFieldsSchema.parse(null).firstName).toBe('')
    expect(scannedFieldsSchema.parse({ idNumber: 123 }).idNumber).toBe('123')
  })

  it('cleans account numbers and checks uploads', () => {
    expect(cleanAccountNumber('0012 3456-7.89ab')).toBe('00123456789AB')
    expect(cleanAccountNumber('007 99999/0012345678-12*')).toBe('00799999001234567812')
    expect(cleanAccountNumber('٠٠٧ ٩٩٩٩٩')).toBe('00799999')
    expect(checkUpload({ name: 'a.exe', size: 1 }, FILE_RULES.documents)).toMatchObject({ details: { file: 'badExtension' } })
    expect(checkUpload({ name: 'a.pdf', size: 1 }, FILE_RULES.documents)).toBeNull()
  })
})
