import type { ApiClient } from '~/core/api/api-client'
import { ApiEndpoints } from '~/core/api/endpoints'
import { guard } from '~/core/utils/result'
import type { Result } from '~/core/utils/result'
import {
  announcementsSchema,
  inquiriesSchema,
  inquirySchema,
  legalDocumentsSchema,
} from '~/features/support/services/support.schemas'
import type { Announcement, Inquiry, InquiryDraft, LegalDocument } from '~/features/support/types/support.types'

export const createSupportService = (api: ApiClient) => ({
  listAnnouncements: (): Promise<Result<Announcement[]>> =>
    guard(async () => announcementsSchema.parse(await api.get(ApiEndpoints.announcements))),

  listInquiries: (): Promise<Result<Inquiry[]>> =>
    guard(async () => inquiriesSchema.parse(await api.get(ApiEndpoints.inquiries))),

  getInquiry: (id: number): Promise<Result<Inquiry>> =>
    guard(async () => inquirySchema.parse(await api.get(ApiEndpoints.inquiry(id)))),

  openInquiry: (draft: InquiryDraft): Promise<Result<Inquiry>> =>
    guard(async () => inquirySchema.parse(await api.post(ApiEndpoints.inquiries, { body: draft }))),

  sendMessage: (id: number, message: string): Promise<Result<Inquiry>> =>
    guard(async () => inquirySchema.parse(await api.post(ApiEndpoints.inquiryMessages(id), { body: { message } }))),

  listLegalDocuments: (): Promise<Result<LegalDocument[]>> =>
    guard(async () => legalDocumentsSchema.parse(await api.get(ApiEndpoints.legalDocuments, { auth: false }))),

  pendingLegalDocuments: (): Promise<Result<LegalDocument[]>> =>
    guard(async () => legalDocumentsSchema.parse(await api.get(ApiEndpoints.legalPending))),

  acceptLegalDocuments: (ids: number[]): Promise<Result<LegalDocument[]>> =>
    guard(async () =>
      legalDocumentsSchema.parse(await api.post(ApiEndpoints.legalAccept, { body: { documents: ids } })),
    ),
})
