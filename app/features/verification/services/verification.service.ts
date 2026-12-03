import type { ApiClient } from '~/core/api/api-client'
import { ApiEndpoints } from '~/core/api/endpoints'
import { guard } from '~/core/utils/result'
import type { Result } from '~/core/utils/result'
import {
  callSchema,
  noticesSchema,
  paymentSchema,
  paymentSettingsSchema,
  paymentsSchema,
  unlocksSchema,
} from '~/features/verification/services/verification.schemas'
import { isCompanyTarget, isFreelancerTarget } from '~/features/verification/types/verification.types'
import type {
  CallCredentials,
  Correction,
  CorrectionTarget,
  PaymentDraft,
  PaymentSettings,
  RegistrationPayment,
  VerificationOverview,
} from '~/features/verification/types/verification.types'

const form = (fields: Record<string, string | Blob>) => {
  const data = new FormData()
  for (const [key, value] of Object.entries(fields)) {
    data.append(key, value)
  }
  return data
}

export type VerificationService = ReturnType<typeof createVerificationService>

const correctionUrls = (target: CorrectionTarget, id: number) => {
  if (isCompanyTarget(target)) {
    return {
      profile: ApiEndpoints.companyProfile,
      image: ApiEndpoints.companyImage,
      documents: ApiEndpoints.companyDocuments,
      financialReplace: ApiEndpoints.companyFinancialReplace,
    }
  }
  if (isFreelancerTarget(target)) {
    return {
      profile: ApiEndpoints.freelancerRegistration(id),
      image: ApiEndpoints.freelancerProfileImage(id),
      documents: ApiEndpoints.freelancerDocuments(id),
      financialReplace: ApiEndpoints.freelancerFinancialReplace(id),
    }
  }
  return {
    profile: ApiEndpoints.registration(id),
    image: ApiEndpoints.profileImage(id),
    documents: ApiEndpoints.documents(id),
    financialReplace: ApiEndpoints.financialReplace(id),
  }
}

export const createVerificationService = (api: ApiClient) => ({
  loadOverview: (): Promise<Result<VerificationOverview>> =>
    guard(async () => ({
      notices: noticesSchema.parse(await api.get(ApiEndpoints.notices)),
      payments: paymentsSchema.parse(await api.get(ApiEndpoints.payments)),
      unlocks: unlocksSchema.parse(await api.get(ApiEndpoints.unlocks)),
    })),

  getPaymentSettings: (): Promise<Result<PaymentSettings>> =>
    guard(async () => paymentSettingsSchema.parse(await api.get(ApiEndpoints.paymentSettings))),

  submitPayment: (draft: PaymentDraft): Promise<Result<RegistrationPayment>> =>
    guard(async () => {
      const body = new FormData()
      body.append('context', draft.target.context)
      body.append('contextId', String(draft.target.contextId))
      body.append('method', draft.method)
      body.append('reference', draft.reference)
      body.append('receipt', draft.receipt, draft.receipt.name)
      return paymentSchema.parse(await api.post(ApiEndpoints.payments, { body }))
    }),

  joinCall: (meetingId: number): Promise<Result<CallCredentials>> =>
    guard(async () => callSchema.parse(await api.post(ApiEndpoints.joinCall(meetingId)))),

  submitCorrection: (target: CorrectionTarget, correction: Correction): Promise<Result<void>> =>
    guard(async () => {
      const id = target.contextId
      const urls = correctionUrls(target, id)
      switch (correction.kind) {
        case 'value':
          await api.patch(urls.profile, {
            body: { [target.field]: correction.value },
          })
          return
        case 'photo':
          await api.put(urls.image, {
            body: form({ image: correction.image }),
          })
          return
        case 'document':
          await api.post(urls.documents, {
            body: form({ type: correction.type, file: correction.file }),
          })
          return
        case 'socialAccount':
          await api.post(ApiEndpoints.socialAccounts(id), { body: { url: correction.url } })
          return
        case 'financialAccount':
          await api.post(urls.financialReplace, {
            body: form({
              institutionName: correction.institution,
              accountNumber: correction.accountNumber,
              accountKey: correction.accountKey,
              documentType: correction.proofType,
              file: correction.proof,
            }),
          })
      }
    }),
})
