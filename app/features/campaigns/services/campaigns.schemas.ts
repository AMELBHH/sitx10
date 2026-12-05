import { z } from 'zod'
import { paginated } from '~/core/utils/pagination'
import { jsonBool, jsonDate, jsonDouble, jsonEnum, jsonInt, jsonString } from '~/core/utils/schema'
import { AD_FORMATS, AD_PLATFORMS, AD_STATUSES, ENTRY_MODES } from '~/features/campaigns/types/campaigns.types'
import type { AdRequestSummary } from '~/features/campaigns/types/campaigns.types'

const enumList = <const T extends readonly string[]>(values: T) =>
  z
    .unknown()
    .optional()
    .transform((value): T[number][] =>
      Array.isArray(value) ? value.filter((item): item is T[number] => values.includes(item as T[number])) : [],
    )

const optionalEnum = <const T extends readonly string[]>(values: T) =>
  z
    .unknown()
    .optional()
    .transform((value): T[number] | null => (values.includes(value as T[number]) ? (value as T[number]) : null))

const partnerSchema = z
  .object({ name: jsonString })
  .nullable()
  .optional()
  .transform((partner) => partner?.name ?? '')

const summaryFields = {
  id: jsonInt,
  code: jsonString,
  status: jsonEnum(AD_STATUSES, 'unknown'),
  entryMode: optionalEnum(ENTRY_MODES),
  formats: enumList(AD_FORMATS),
  platforms: enumList(AD_PLATFORMS),
  requiresTravel: jsonBool,
  needsPlatformServices: jsonBool,
  budgetAmount: jsonDouble,
  currency: jsonString,
  publishDeadline: jsonDate,
  agreedAt: jsonDate,
}

export const influencerAdSchema = z
  .object({ ...summaryFields, client: partnerSchema })
  .transform(({ client, ...json }): AdRequestSummary => ({ ...json, partnerName: client }))

export const companyAdSchema = z
  .object({ ...summaryFields, influencer: partnerSchema })
  .transform(({ influencer, ...json }): AdRequestSummary => ({ ...json, partnerName: influencer }))

export const influencerAdsPageSchema = paginated(influencerAdSchema)
export const companyAdsPageSchema = paginated(companyAdSchema)
