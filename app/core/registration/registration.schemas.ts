import { z } from 'zod'
import { FINANCIAL_KINDS } from '~/core/registration/registration.types'
import type { FinancialAccount, ScannedFields } from '~/core/registration/registration.types'
import { emptyScannedFields, newFinancialAccount } from '~/core/registration/registration.catalog'
import { jsonDate, jsonEnum, jsonString, jsonText } from '~/core/utils/schema'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export const listOf = <S extends z.ZodType>(item: S) =>
  z.unknown().transform((data): z.output<S>[] => {
    const items = Array.isArray(data) ? data : isRecord(data) && Array.isArray(data.results) ? data.results : []
    return items.map((entry) => item.parse(entry))
  })

export const financialAccountSchema = z.object({
  id: z.number(),
  kind: jsonEnum(FINANCIAL_KINDS, 'other'),
  institutionName: jsonString,
  accountNumber: jsonString,
  accountKey: jsonString,
  keyValid: z.boolean().nullish().transform((value) => value ?? null),
}) satisfies z.ZodType<FinancialAccount, unknown>

const scannedFieldsObject = z.object({
  firstName: jsonText,
  lastName: jsonText,
  idNumber: jsonText,
  nationalId: jsonText,
  birthDate: jsonDate,
  birthPlace: jsonText,
})

export const scannedFieldsSchema = z
  .unknown()
  .transform((value): ScannedFields => (isRecord(value) ? scannedFieldsObject.parse(value) : emptyScannedFields()))

export const institutionAccountSchema = z
  .object({ institution: jsonString, accountNumber: jsonString })
  .transform((json) => newFinancialAccount(json.accountNumber, json.institution))
