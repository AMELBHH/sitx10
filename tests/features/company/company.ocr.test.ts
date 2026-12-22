import { describe, expect, it } from 'vitest'
import { emptyScannedFields } from '~/core/registration/registration.catalog'
import { ok } from '~/core/utils/result'
import { createCompanyService } from '~/features/company/services/company.service'
import type { CompanyService } from '~/features/company/services/company.service'
import { companyDocumentSchema } from '~/features/company/services/company.schemas'
import { createUploadCompanyDocumentUseCase } from '~/features/company/usecases/upload-company-document.usecase'
import { fakeApi } from '../auth/fakes'

const image = new File([new Uint8Array(8)], 'card.jpg')
const scanned = { ...emptyScannedFields(), firstName: 'سارة', lastName: 'بن علي', nationalId: '109950123456789012' }

const fakeService = () => {
  const calls: unknown[][] = []
  const service = {
    uploadDocument: async (...args: unknown[]) => {
      calls.push(args)
      return ok(companyDocumentSchema.parse({ id: 1, type: 'identityFront', checkStatus: 'passed', extracted: { lastName: 'BENALI' } }))
    },
  } as unknown as CompanyService
  return { service, calls }
}

const upload = { type: 'identityFront' as const, file: image, financialAccountId: null, description: '', acceptUnreadable: false }

describe('company on-device reading', () => {
  it('stops unreadable identity cards before uploading', async () => {
    const { service, calls } = fakeService()
    const run = createUploadCompanyDocumentUseCase(service, { document: async () => ({ recognized: false, text: 'x', scanned }) })

    expect(await run(upload)).toMatchObject({ ok: false, failure: { code: 'document_unrecognized' } })
    expect(calls).toHaveLength(0)
    await run({ ...upload, acceptUnreadable: true })
    expect(calls[0]![0]).toMatchObject({ acceptUnreadable: true })
  })

  it('sends the device text and fills missing fields', async () => {
    const { service, calls } = fakeService()
    const run = createUploadCompanyDocumentUseCase(service, { document: async () => ({ recognized: true, text: 'lines', scanned }) })
    const result = await run(upload)

    expect(calls[0]).toEqual([{ ...upload, acceptUnreadable: true }, 'lines'])
    expect(result).toMatchObject({ ok: true, value: { scanned: { lastName: 'BENALI', firstName: 'سارة', nationalId: '109950123456789012' } } })
  })

  it('leaves other documents to the server', async () => {
    const { service, calls } = fakeService()
    const read: string[] = []
    const run = createUploadCompanyDocumentUseCase(service, {
      document: async (type) => {
        read.push(type)
        return null
      },
    })
    const proof = { ...upload, type: 'financialProof' as const, financialAccountId: 3 }
    await run(proof)

    expect(read).toEqual([])
    expect(calls[0]).toEqual([proof, ''])
  })

  it('posts the device text with the document', async () => {
    const { api, calls } = fakeApi(() => ({ id: 1, type: 'identityFront' }))
    await createCompanyService(api).uploadDocument(upload, 'lines')
    await createCompanyService(api).uploadDocument(upload)

    expect((calls[0]!.body as FormData).get('ocrText')).toBe('lines')
    expect((calls[1]!.body as FormData).has('ocrText')).toBe(false)
  })
})
