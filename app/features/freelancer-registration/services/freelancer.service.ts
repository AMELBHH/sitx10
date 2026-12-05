import type { ApiClient } from '~/core/api/api-client'
import { ApiEndpoints } from '~/core/api/endpoints'
import { financialAccountSchema, institutionAccountSchema, listOf } from '~/core/registration/registration.schemas'
import type { FinancialAccount } from '~/core/registration/registration.types'
import { guard } from '~/core/utils/result'
import type { Result } from '~/core/utils/result'
import { userSchema } from '~/features/auth/services/auth.schemas'
import type { User } from '~/features/auth/types/auth.types'
import { isFreelancerEditable } from '~/features/freelancer-registration/freelancer.access'
import { financialAccountPayload, sectionPayload } from '~/features/freelancer-registration/services/freelancer.payloads'
import {
  freelanceDomainsSchema,
  freelancerDocumentSchema,
  freelancerSchema,
  portfolioItemSchema,
} from '~/features/freelancer-registration/services/freelancer.schemas'
import type {
  FreelanceDomain,
  FreelancerDocument,
  FreelancerPortfolioItem,
  FreelancerRegistration,
  FreelancerSection,
  FreelancerUpload,
} from '~/features/freelancer-registration/types/freelancer.types'
import { meetingSchema } from '~/features/influencer-registration/services/registration.schemas'
import type { VerificationMeeting } from '~/features/influencer-registration/types/registration.types'

const MEETING_CONTEXT = 'freelancerRegistration'

export type FreelancerBundle = {
  readonly registration: FreelancerRegistration | null
  readonly portfolio: readonly FreelancerPortfolioItem[]
  readonly financialAccounts: readonly FinancialAccount[]
  readonly documents: readonly FreelancerDocument[]
  readonly meeting: VerificationMeeting | null
}

export type FreelancerDetails = Pick<FreelancerBundle, 'financialAccounts' | 'documents'>

const form =(fields: Record<string, string | Blob | null | undefined>) => {
  const data = new FormData()
  for (const [key, value] of Object.entries(fields)) {
    if (value !== null && value !== undefined) {
      data.append(key, value)
    }
  }
  return data
}

const latestScheduled = (meetings: readonly VerificationMeeting[], registrationId: number) =>
  meetings
    .filter((meeting) => meeting.contextId === registrationId && meeting.status === 'scheduled')
    .reduce<VerificationMeeting | null>(
      (latest, meeting) => (latest === null || meeting.scheduledAt > latest.scheduledAt ? meeting : latest),
      null,
    )

export type FreelancerService = ReturnType<typeof createFreelancerService>

export const createFreelancerService = (api: ApiClient) => {
  const registration = (data: unknown) => freelancerSchema.parse(data)

  return {
    load: (): Promise<Result<FreelancerBundle>> =>
      guard(async () => {
        const all = listOf(freelancerSchema).parse(await api.get(ApiEndpoints.freelancerRegistrations))
        const current = all.find((item) => item.isCurrent) ?? null
        const empty: FreelancerBundle = { registration: null, portfolio: [], financialAccounts: [], documents: [], meeting: null }
        if (current === null) {
          return empty
        }
        const portfolio = listOf(portfolioItemSchema).parse(await api.get(ApiEndpoints.freelancerPortfolio(current.id)))
        if (isFreelancerEditable(current)) {
          const financialAccounts = listOf(financialAccountSchema).parse(
            await api.get(ApiEndpoints.freelancerFinancialAccounts(current.id)),
          )
          const documents = listOf(freelancerDocumentSchema).parse(await api.get(ApiEndpoints.freelancerDocuments(current.id)))
          return { ...empty, registration: current, portfolio, financialAccounts, documents }
        }
        const meeting =
          current.status === 'meetingScheduled'
            ? latestScheduled(
                listOf(meetingSchema).parse(await api.get(ApiEndpoints.meetings, { query: { context: MEETING_CONTEXT } })),
                current.id,
              )
            : null
        return { ...empty, registration: current, portfolio, meeting }
      }),

    details: (registrationId: number): Promise<Result<FreelancerDetails>> =>
      guard(async () => ({
        financialAccounts: listOf(financialAccountSchema).parse(
          await api.get(ApiEndpoints.freelancerFinancialAccounts(registrationId)),
        ),
        documents: listOf(freelancerDocumentSchema).parse(await api.get(ApiEndpoints.freelancerDocuments(registrationId))),
      })),

    currentUser:(): Promise<Result<User>> => guard(async () => userSchema.parse(await api.get(ApiEndpoints.me))),

    domains: (): Promise<Result<FreelanceDomain[]>> =>
      guard(async () => freelanceDomainsSchema.parse(await api.get(ApiEndpoints.freelanceDomains, { auth: false }))),

    create: (section: FreelancerSection): Promise<Result<FreelancerRegistration>> =>
      guard(async () => registration(await api.post(ApiEndpoints.freelancerRegistrations, { body: sectionPayload(section) }))),

    saveSection: (id: number, section: FreelancerSection): Promise<Result<FreelancerRegistration>> =>
      guard(async () => registration(await api.patch(ApiEndpoints.freelancerRegistration(id), { body: sectionPayload(section) }))),

    submit: (id: number): Promise<Result<FreelancerRegistration>> =>
      guard(async () => registration(await api.post(ApiEndpoints.freelancerSubmit(id)))),

    uploadPhoto: (id: number, image: File): Promise<Result<FreelancerRegistration>> =>
      guard(async () => registration(await api.put(ApiEndpoints.freelancerProfileImage(id), { body: form({ image }) }))),

    deletePhoto: (id: number): Promise<Result<void>> =>
      guard(async () => {
        await api.delete(ApiEndpoints.freelancerProfileImage(id))
      }),

    addPortfolioItem: (registrationId: number, link: string, file: File | null): Promise<Result<FreelancerPortfolioItem>> =>
      guard(async () => {
        const body = file === null ? { link } : form({ file })
        return portfolioItemSchema.parse(await api.post(ApiEndpoints.freelancerPortfolio(registrationId), { body }))
      }),

    deletePortfolioItem: (id: number): Promise<Result<void>> =>
      guard(async () => {
        await api.delete(ApiEndpoints.freelancerPortfolioItem(id))
      }),

    addFinancialAccount: (registrationId: number, account: FinancialAccount): Promise<Result<FinancialAccount>> =>
      guard(async () =>
        financialAccountSchema.parse(
          await api.post(ApiEndpoints.freelancerFinancialAccounts(registrationId), { body: financialAccountPayload(account) }),
        ),
      ),

    deleteFinancialAccount: (id: number): Promise<Result<void>> =>
      guard(async () => {
        await api.delete(ApiEndpoints.freelancerFinancialAccount(id))
      }),

    readFinancialDocument: (registrationId: number, file: File): Promise<Result<FinancialAccount>> =>
      guard(async () =>
        institutionAccountSchema.parse(await api.post(ApiEndpoints.freelancerFinancialRead(registrationId), { body: form({ file }) })),
      ),

    uploadDocument: (registrationId: number, upload: FreelancerUpload, ocrText = ''): Promise<Result<FreelancerDocument>> =>
      guard(async () => {
        const body = form({
          type: upload.type,
          financialAccountId: upload.financialAccountId === null ? null : String(upload.financialAccountId),
          acceptUnreadable: upload.acceptUnreadable ? 'true' : null,
          ocrText: ocrText === '' ? null : ocrText,
          file: upload.file,
        })
        return freelancerDocumentSchema.parse(await api.post(ApiEndpoints.freelancerDocuments(registrationId), { body }))
      }),

    deleteDocument: (id: number): Promise<Result<void>> =>
      guard(async () => {
        await api.delete(ApiEndpoints.freelancerDocument(id))
      }),
  }
}
