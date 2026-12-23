import type { ApiClient } from '~/core/api/api-client'
import { ApiEndpoints } from '~/core/api/endpoints'
import { financialAccountSchema, institutionAccountSchema, listOf } from '~/core/registration/registration.schemas'
import type { FinancialAccount, SocialPlatform } from '~/core/registration/registration.types'
import type { PhylloSession } from '~/core/social/phyllo-connect'
import { guard } from '~/core/utils/result'
import type { Result } from '~/core/utils/result'
import { userSchema } from '~/features/auth/services/auth.schemas'
import type { User } from '~/features/auth/types/auth.types'
import { isRegistrationEditable } from '~/features/influencer-registration/registration.access'
import {
  financialAccountPayload,
  portfolioPayload,
  sectionPayload,
} from '~/features/influencer-registration/services/registration.payloads'
import {
  connectSessionSchema,
  linkingOptionsSchema,
  meetingSchema,
  portfolioItemSchema,
  registrationDocumentSchema,
  registrationSchema,
  socialAccountSchema,
} from '~/features/influencer-registration/services/registration.schemas'
import type {
  LinkingOptions,
  PortfolioDraft,
  PortfolioItem,
  Registration,
  RegistrationBundle,
  RegistrationDetails,
  RegistrationDocument,
  RegistrationSection,
  RegistrationUpload,
  SocialAccount,
  VerificationMeeting,
} from '~/features/influencer-registration/types/registration.types'

const MEETING_CONTEXT = 'influencerRegistration'

const form = (fields: Record<string, string | Blob | null | undefined>) => {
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

export type RegistrationService = ReturnType<typeof createRegistrationService>

export const createRegistrationService = (api: ApiClient) => {
  const registration = (data: unknown) => registrationSchema.parse(data)
  const social = (data: unknown) => socialAccountSchema.parse(data)

  return {
    load: (): Promise<Result<RegistrationBundle>> =>
      guard(async () => {
        const all = listOf(registrationSchema).parse(await api.get(ApiEndpoints.registrations))
        const current = all.find((item) => item.isCurrent) ?? null
        const empty: RegistrationBundle = {
          registration: null,
          socialAccounts: [],
          portfolio: [],
          financialAccounts: [],
          documents: [],
          meeting: null,
        }
        if (current === null) {
          return empty
        }
        const portfolio = listOf(portfolioItemSchema).parse(await api.get(ApiEndpoints.portfolio(current.id)))
        if (isRegistrationEditable(current)) {
          const socialAccounts = listOf(socialAccountSchema).parse(await api.get(ApiEndpoints.socialAccounts(current.id)))
          const financialAccounts = listOf(financialAccountSchema).parse(await api.get(ApiEndpoints.financialAccounts(current.id)))
          const documents = listOf(registrationDocumentSchema).parse(await api.get(ApiEndpoints.documents(current.id)))
          return { ...empty, registration: current, socialAccounts, portfolio, financialAccounts, documents }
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

    details: (registrationId: number): Promise<Result<RegistrationDetails>> =>
      guard(async () => ({
        socialAccounts: listOf(socialAccountSchema).parse(await api.get(ApiEndpoints.socialAccounts(registrationId))),
        financialAccounts: listOf(financialAccountSchema).parse(await api.get(ApiEndpoints.financialAccounts(registrationId))),
        documents: listOf(registrationDocumentSchema).parse(await api.get(ApiEndpoints.documents(registrationId))),
      })),

    currentUser: (): Promise<Result<User>> => guard(async () => userSchema.parse(await api.get(ApiEndpoints.me))),

    create: (section: RegistrationSection | null): Promise<Result<Registration>> =>
      guard(async () =>
        registration(await api.post(ApiEndpoints.registrations, { body: section === null ? {} : sectionPayload(section) })),
      ),

    saveSection: (id: number, section: RegistrationSection): Promise<Result<Registration>> =>
      guard(async () => registration(await api.patch(ApiEndpoints.registration(id), { body: sectionPayload(section) }))),

    submit: (id: number): Promise<Result<Registration>> =>
      guard(async () => registration(await api.post(ApiEndpoints.submitRegistration(id)))),

    uploadPhoto: (id: number, image: File): Promise<Result<Registration>> =>
      guard(async () => registration(await api.put(ApiEndpoints.profileImage(id), { body: form({ image }) }))),

    deletePhoto: (id: number): Promise<Result<void>> =>
      guard(async () => {
        await api.delete(ApiEndpoints.profileImage(id))
      }),

    addSocialAccount: (registrationId: number, url: string): Promise<Result<SocialAccount>> =>
      guard(async () => social(await api.post(ApiEndpoints.socialAccounts(registrationId), { body: { url } }))),

    updateSocialAccount: (id: number, accountName: string, followers: number): Promise<Result<SocialAccount>> =>
      guard(async () => social(await api.patch(ApiEndpoints.socialAccount(id), { body: { accountName, followers } }))),

    linkingOptions: (registrationId: number): Promise<Result<LinkingOptions>> =>
      guard(async () => linkingOptionsSchema.parse(await api.get(ApiEndpoints.socialConnect(registrationId)))),

    createConnectSession: (registrationId: number, platform: SocialPlatform): Promise<Result<PhylloSession>> =>
      guard(async () =>
        connectSessionSchema.parse(await api.post(ApiEndpoints.socialConnect(registrationId), { body: { platform } })),
      ),

    linkSocialAccount: (registrationId: number, accountId: string): Promise<Result<SocialAccount>> =>
      guard(async () => social(await api.post(ApiEndpoints.socialLink(registrationId), { body: { accountId } }))),

    refreshSocialAccount: (id: number): Promise<Result<SocialAccount>> =>
      guard(async () => social(await api.post(ApiEndpoints.refreshSocialAccount(id)))),

    deleteSocialAccount: (id: number): Promise<Result<void>> =>
      guard(async () => {
        await api.delete(ApiEndpoints.socialAccount(id))
      }),

    applySocialScreenshot: (id: number, file: File): Promise<Result<SocialAccount>> =>
      guard(async () => social(await api.post(ApiEndpoints.socialScreenshot(id), { body: form({ file }) }))),

    addPortfolioItem: (registrationId: number, item: PortfolioDraft, file: File | null): Promise<Result<PortfolioItem>> =>
      guard(async () => {
        const body = file === null ? portfolioPayload(item) : form({ ...portfolioPayload(item), file })
        return portfolioItemSchema.parse(await api.post(ApiEndpoints.portfolio(registrationId), { body }))
      }),

    deletePortfolioItem: (id: number): Promise<Result<void>> =>
      guard(async () => {
        await api.delete(ApiEndpoints.portfolioItem(id))
      }),

    addFinancialAccount: (registrationId: number, account: FinancialAccount): Promise<Result<FinancialAccount>> =>
      guard(async () =>
        financialAccountSchema.parse(
          await api.post(ApiEndpoints.financialAccounts(registrationId), { body: financialAccountPayload(account) }),
        ),
      ),

    deleteFinancialAccount: (id: number): Promise<Result<void>> =>
      guard(async () => {
        await api.delete(ApiEndpoints.financialAccount(id))
      }),

    readFinancialDocument: (registrationId: number, file: File): Promise<Result<FinancialAccount>> =>
      guard(async () =>
        institutionAccountSchema.parse(await api.post(ApiEndpoints.financialRead(registrationId), { body: form({ file }) })),
      ),

    uploadDocument: (registrationId: number, upload: RegistrationUpload, ocrText = ''): Promise<Result<RegistrationDocument>> =>
      guard(async () => {
        const body = form({
          type: upload.type,
          financialAccountId: upload.financialAccountId === null ? null : String(upload.financialAccountId),
          acceptUnreadable: upload.acceptUnreadable ? 'true' : null,
          ocrText: ocrText === '' ? null : ocrText,
          file: upload.file,
        })
        return registrationDocumentSchema.parse(await api.post(ApiEndpoints.documents(registrationId), { body }))
      }),

    deleteDocument: (id: number): Promise<Result<void>> =>
      guard(async () => {
        await api.delete(ApiEndpoints.document(id))
      }),
  }
}
