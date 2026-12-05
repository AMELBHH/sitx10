import { z } from 'zod'
import { jsonDate, jsonEnum, jsonInt, jsonString, jsonText } from '~/core/utils/schema'
import { NOTICE_KINDS, PAYMENT_METHODS, PAYMENT_STATUSES } from '~/features/verification/types/verification.types'
import type {
  CallCredentials,
  FieldUnlock,
  PaymentMethod,
  PaymentSettings,
  RegistrationPayment,
  VerificationNotice,
} from '~/features/verification/types/verification.types'

export const noticeSchema = z
  .object({
    id: jsonInt,
    context: jsonString,
    contextId: jsonInt,
    kind: jsonEnum(NOTICE_KINDS, 'unknown'),
    text: jsonString,
    meeting: z
      .object({ id: jsonInt, scheduledAt: jsonDate, callStartedAt: z.unknown().optional(), callEndedAt: z.unknown().optional() })
      .nullable()
      .optional(),
    field: z.string().nullable().optional(),
  })
  .transform(
    (json): VerificationNotice => ({
      id: json.id,
      context: json.context,
      contextId: json.contextId,
      kind: json.kind,
      text: json.text,
      meetingAt: json.meeting?.scheduledAt ?? null,
      meetingId: json.meeting ? json.meeting.id : null,
      callLive: Boolean(json.meeting?.callStartedAt) && !json.meeting?.callEndedAt,
      field: json.field ?? null,
    }),
  )

export const paymentSettingsSchema = z
  .object({
    influencerFee: jsonText,
    companyFee: jsonText,
    currency: jsonString,
    accountHolder: jsonString,
    ccpNumber: jsonString,
    ccpKey: jsonString,
    rip: jsonString,
    instructions: jsonString,
  })
  .transform((json): PaymentSettings => json)

export const paymentSchema = z
  .object({
    id: jsonInt,
    context: jsonString,
    contextId: jsonInt,
    amount: jsonText,
    currency: jsonString,
    method: z
      .unknown()
      .optional()
      .transform((value) => (PAYMENT_METHODS.includes(value as PaymentMethod) ? (value as PaymentMethod) : null)),
    reference: jsonString,
    receiptUrl: z
      .unknown()
      .optional()
      .transform((value) => (typeof value === 'string' && value !== '' ? value : null)),
    status: jsonEnum(PAYMENT_STATUSES, 'unknown'),
    rejectReason: jsonString,
    createdAt: jsonDate,
  })
  .transform((json): RegistrationPayment => json)

export const unlockSchema = z
  .object({
    id: jsonInt,
    context: jsonString,
    contextId: jsonInt,
    field: jsonString,
    note: jsonString,
    oldValue: z.unknown().optional(),
  })
  .transform((json): FieldUnlock => ({ ...json, oldValue: json.oldValue ?? null }))

export const callSchema = z
  .object({
    call: z.object({ appId: jsonString, channel: jsonString, token: jsonString, uid: jsonInt }),
  })
  .transform((json): CallCredentials => json.call)

const listOrPage = <S extends z.ZodType>(item: S) =>
  z.union([z.array(item), z.object({ results: z.array(item) }).transform((page) => page.results)])

export const noticesSchema = listOrPage(noticeSchema)
export const paymentsSchema = listOrPage(paymentSchema)
export const unlocksSchema = listOrPage(unlockSchema)
