import { describe, expect, it } from 'vitest'
import { emptyScannedFields } from '~/core/registration/registration.catalog'
import type { RegistrationService } from '~/features/influencer-registration/services/registration.service'
import { createReadRegistrationFinancialDocumentUseCase } from '~/features/influencer-registration/usecases/read-registration-financial-document.usecase'
import { createUploadRegistrationDocumentUseCase } from '~/features/influencer-registration/usecases/upload-registration-document.usecase'
import { ok } from '~/core/utils/result'

const image = new File([new Uint8Array(8)], 'card.jpg')
const scanned = { ...emptyScannedFields(), firstName: 'أمال', lastName: 'بن علي', nationalId: '109950123456789012' }

const fakeService = () => {
  const calls: unknown[][] = []
  const service = {
    uploadDocument: async (...args: unknown[]) => {
      calls.push(args)
      return ok({
        id: 1,
        type: 'identityFront',
        financialAccountId: null,
        fileName: 'card.jpg',
        verified: false,
        check: 'passed',
        scanned: { ...emptyScannedFields(), lastName: 'BENALI' },
        downloadUrl: '',
        createdAt: null,
      })
    },
    readFinancialDocument: async (...args: unknown[]) => {
      calls.push(['read', ...args])
      return ok({ id: 0, kind: 'other', institutionName: 'bna', accountNumber: '1', accountKey: '', keyValid: null })
    },
  } as unknown as RegistrationService
  return { service, calls }
}

const upload = { type: 'identityFront' as const, file: image, financialAccountId: null, acceptUnreadable: false }

describe('on-device reading', () => {
  it('stops unreadable cards before uploading', async () => {
    const { service, calls } = fakeService()
    const run = createUploadRegistrationDocumentUseCase(service, { document: async () => ({ recognized: false, text: 'x', scanned }) })

    expect(await run({ registrationId: 5, upload })).toMatchObject({ ok: false, failure: { code: 'document_unrecognized' } })
    expect(calls).toHaveLength(0)
    await run({ registrationId: 5, upload: { ...upload, acceptUnreadable: true } })
    expect(calls[0]![1]).toMatchObject({ acceptUnreadable: true })
  })

  it('sends the text and fills missing fields from the device', async () => {
    const { service, calls } = fakeService()
    const run = createUploadRegistrationDocumentUseCase(service, { document: async () => ({ recognized: true, text: 'lines', scanned }) })
    const result = await run({ registrationId: 5, upload })

    expect(calls[0]).toEqual([5, { ...upload, acceptUnreadable: true }, 'lines'])
    expect(result).toMatchObject({ ok: true, value: { scanned: { lastName: 'BENALI', firstName: 'أمال', nationalId: '109950123456789012' } } })
  })

  it('reads cheques on the device and falls back to the server for pdf', async () => {
    const { service, calls } = fakeService()
    const reading = { value: { rib: '00799999002123456712', bankCode: '007', accountNumber: '0021234567', accountKey: '12', owner: '' }, text: '', recognized: true }
    const read = createReadRegistrationFinancialDocumentUseCase(service, { cheque: async (file) => (file.name.endsWith('.pdf') ? null : reading) })

    expect(await read({ id: 5, file: image })).toMatchObject({ ok: true, value: { institutionName: 'algeriePoste', accountNumber: '00799999002123456712' } })
    expect(calls).toHaveLength(0)
    await read({ id: 5, file: new File(['%PDF'], 'rib.pdf') })
    expect(calls[0]![0]).toBe('read')
  })
})
