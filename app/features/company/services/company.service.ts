import type { ApiClient } from '~/core/api/api-client'
import { ApiEndpoints } from '~/core/api/endpoints'
import { ServerException } from '~/core/errors/exceptions'
import { toAppException } from '~/core/errors/error-mapper'
import { financialAccountSchema, institutionAccountSchema, listOf } from '~/core/registration/registration.schemas'
import type { FinancialAccount } from '~/core/registration/registration.types'
import { guard } from '~/core/utils/result'
import type { Result } from '~/core/utils/result'
import { userSchema } from '~/features/auth/services/auth.schemas'
import type { User } from '~/features/auth/types/auth.types'
import {
  companyDocumentSchema,
  companyProfileSchema,
  marketingReadSchema,
} from '~/features/company/services/company.schemas'
import { financialAccountPayload, sectionPayload, typePayload } from '~/features/company/services/company.payloads'
import type {
  BusinessType,
  CompanyBundle,
  CompanyDetails,
  CompanyDocument,
  CompanyProfile,
  CompanySection,
  CompanyUpload,
  MarketingPage,
} from '~/features/company/types/company.types'

const isEditable = (profile: CompanyProfile) => profile.status === 'draft' || profile.status === 'needsChanges'

const form = (fields: Record<string, string | Blob | null | undefined>) => {
  const data = new FormData()
  for (const [key, value] of Object.entries(fields)) {
    if (value !== null && value !== undefined) {
      data.append(key, value)
    }
  }
  return data
}

export type CompanyService = ReturnType<typeof createCompanyService>

export const createCompanyService = (api: ApiClient) => {
  const profile = (data: unknown) => companyProfileSchema.parse(data)

  const getProfile = async (): Promise<CompanyProfile | null> => {
    try {
      return profile(await api.get(ApiEndpoints.companyProfile))
    }
    catch (error) {
      const exception = toAppException(error)
      if (exception instanceof ServerException && exception.statusCode === 404) {
        return null
      }
      throw exception
    }
  }

  return {
    load: (): Promise<Result<CompanyBundle>> =>
      guard(async () => {
        const current = await getProfile()
        if (current === null) {
          return { profile: null, documents: [], financialAccounts: [] }
        }
        if (!isEditable(current)) {
          return { profile: current, documents: [], financialAccounts: [] }
        }
        const documents = listOf(companyDocumentSchema).parse(await api.get(ApiEndpoints.companyDocuments))
        const financialAccounts = listOf(financialAccountSchema).parse(await api.get(ApiEndpoints.companyFinancialAccounts))
        return { profile: current, documents, financialAccounts }
      }),

    currentUser: (): Promise<Result<User>> => guard(async () => userSchema.parse(await api.get(ApiEndpoints.me))),

    details: (): Promise<Result<CompanyDetails>> =>
      guard(async () => ({
        documents: listOf(companyDocumentSchema).parse(await api.get(ApiEndpoints.companyDocuments)),
        financialAccounts: listOf(financialAccountSchema).parse(await api.get(ApiEndpoints.companyFinancialAccounts)),
      })),

    create: (type: BusinessType): Promise<Result<CompanyProfile>> =>
      guard(async () => profile(await api.post(ApiEndpoints.companyProfile, { body: typePayload(type) }))),

    updateType: (type: BusinessType): Promise<Result<CompanyProfile>> =>
      guard(async () => profile(await api.patch(ApiEndpoints.companyProfile, { body: typePayload(type) }))),

    saveSection: (section: CompanySection): Promise<Result<CompanyProfile>> =>
      guard(async () => profile(await api.patch(ApiEndpoints.companyProfile, { body: sectionPayload(section) }))),

    uploadPhoto: (image: File): Promise<Result<CompanyProfile>> =>
      guard(async () => profile(await api.put(ApiEndpoints.companyImage, { body: form({ image }) }))),

    deletePhoto: (): Promise<Result<void>> =>
      guard(async () => {
        await api.delete(ApiEndpoints.companyImage)
      }),

    uploadDocument: (upload: CompanyUpload, ocrText = ''): Promise<Result<CompanyDocument>> =>
      guard(async () => {
        const body = form({
          type: upload.type,
          file: upload.file,
          financialAccountId: upload.financialAccountId === null ? null : String(upload.financialAccountId),
          description: upload.description === '' ? null : upload.description,
          acceptUnreadable: upload.acceptUnreadable ? 'true' : null,
          ocrText: ocrText === '' ? null : ocrText,
        })
        return companyDocumentSchema.parse(await api.post(ApiEndpoints.companyDocuments, { body }))
      }),

    deleteDocument: (id: number): Promise<Result<void>> =>
      guard(async () => {
        await api.delete(ApiEndpoints.companyDocument(id))
      }),

    addFinancialAccount: (account: FinancialAccount): Promise<Result<FinancialAccount>> =>
      guard(async () =>
        financialAccountSchema.parse(
          await api.post(ApiEndpoints.companyFinancialAccounts, { body: financialAccountPayload(account) }),
        ),
      ),

    deleteFinancialAccount: (id: number): Promise<Result<void>> =>
      guard(async () => {
        await api.delete(ApiEndpoints.companyFinancialAccount(id))
      }),

    readFinancialDocument: (file: File): Promise<Result<FinancialAccount>> =>
      guard(async () => institutionAccountSchema.parse(await api.post(ApiEndpoints.companyFinancialRead, { body: form({ file }) }))),

    readMarketingScreenshot: (file: File, url: string): Promise<Result<MarketingPage>> =>
      guard(async () => {
        const json = marketingReadSchema.parse(await api.post(ApiEndpoints.companyMarketingRead, { body: form({ file, url }) }))
        return { url, platform: 'website', username: '', accountName: json.accountName, followers: json.followers }
      }),

    submit: (): Promise<Result<CompanyProfile>> =>
      guard(async () => profile(await api.post(ApiEndpoints.companySubmit))),
  }
}
