import { z } from 'zod'
import { jsonBool, jsonDate, jsonEnum, jsonInt, jsonString } from '~/core/utils/schema'
import { INQUIRY_CATEGORIES, INQUIRY_STATUSES, LEGAL_KINDS } from '~/features/support/types/support.types'
import type { Announcement, Inquiry, InquiryMessage, LegalDocument } from '~/features/support/types/support.types'

const listOrPage = <S extends z.ZodType>(item: S) =>
  z.union([z.array(item), z.object({ results: z.array(item) }).transform((page) => page.results)])

export const announcementSchema = z
  .object({ id: jsonInt, title: jsonString, body: jsonString, publishedAt: jsonDate })
  .transform((json): Announcement => json)

const messageSchema = z
  .object({ id: jsonInt, body: jsonString, fromStaff: jsonBool, createdAt: jsonDate })
  .transform((json): InquiryMessage => json)

export const inquirySchema = z
  .object({
    id: jsonInt,
    category: jsonEnum(INQUIRY_CATEGORIES, 'other'),
    subject: jsonString,
    status: jsonEnum([...INQUIRY_STATUSES, 'unknown'] as const, 'unknown'),
    lastMessageAt: jsonDate,
    messages: z.array(messageSchema).optional(),
  })
  .transform((json): Inquiry => ({ ...json, messages: json.messages ?? [] }))

export const legalDocumentSchema = z
  .object({
    id: jsonInt,
    kind: jsonEnum([...LEGAL_KINDS, 'unknown'] as const, 'unknown'),
    version: jsonInt,
    title: jsonString,
    body: jsonString,
    publishedAt: jsonDate,
  })
  .transform((json): LegalDocument => json)

export const announcementsSchema = listOrPage(announcementSchema)
export const legalDocumentsSchema = listOrPage(legalDocumentSchema)
export const inquiriesSchema = listOrPage(inquirySchema)
