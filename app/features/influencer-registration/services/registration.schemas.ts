import { z } from 'zod'
import { VERIFICATION_STATUSES } from '~/core/enums/verification-status'
import { scannedFieldsSchema } from '~/core/registration/registration.schemas'
import { DOCUMENT_CHECKS, SOCIAL_PLATFORMS } from '~/core/registration/registration.types'
import type { SocialPlatform } from '~/core/registration/registration.types'
import type { PhylloSession } from '~/core/social/phyllo-connect'
import { jsonBool, jsonDate, jsonEnum, jsonInt, jsonMaybeBool, jsonOptionalInt, jsonString, jsonStrings } from '~/core/utils/schema'
import { emptyAudience } from '~/features/influencer-registration/registration.catalog'
import {
  DOCUMENT_TYPES,
  ENTITY_TYPES,
  FACEBOOK_ACCOUNT_TYPES,
  LANGUAGE_LEVELS,
  MEETING_STATUSES,
  SOCIAL_SOURCES,
} from '~/features/influencer-registration/types/registration.types'
import type {
  Audience,
  ContentLanguage,
  LinkingOptions,
  PlatformAudience,
  PortfolioItem,
  Registration,
  RegistrationDocument,
  Shares,
  SocialAccount,
  VerificationMeeting,
} from '~/features/influencer-registration/types/registration.types'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const records = (value: unknown) => (Array.isArray(value) ? value.filter(isRecord) : [])

const number = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : 0)

const text = (value: unknown) => (typeof value === 'string' ? value : '')

const strings = (value: unknown) => (Array.isArray(value) ? value.map((item) => String(item)) : [])

const maybeEnum = <const T extends readonly string[]>(values: T) =>
  z
    .unknown()
    .optional()
    .transform((value): T[number] | null => (values.includes(value as T[number]) ? (value as T[number]) : null))

const isPlatform = (value: string): value is SocialPlatform => (SOCIAL_PLATFORMS as readonly string[]).includes(value)

const keyShares = (value: unknown) => records(value).map((item) => ({ key: text(item.key), percent: number(item.percent) }))

const platformAudience = z
  .unknown()
  .optional()
  .transform((value): PlatformAudience | null =>
    isRecord(value)
      ? {
          countries: records(value.countries).map((item) => ({ country: text(item.country), percent: number(item.percent) })),
          cities: records(value.cities).map((item) => ({ name: text(item.name), percent: number(item.percent) })),
          gender: keyShares(value.gender),
          ages: keyShares(value.ages),
        }
      : null,
  )

const sharesFrom = (value: unknown): Shares =>
  Object.fromEntries(records(value).map((item) => [String(item.key), number(item.percent)]))

export const audienceFrom = (value: unknown): Audience => {
  if (!isRecord(value)) {
    return emptyAudience()
  }
  const activity = isRecord(value.activity) ? value.activity : {}
  return {
    countries: records(value.countries).map((item) => ({
      country: text(item.country),
      percent: number(item.percent),
      regions: sharesFrom(item.regions),
    })),
    gender: sharesFrom(value.gender),
    ages: sharesFrom(value.ages),
    languages: sharesFrom(value.languages),
    topPlatforms: strings(value.topPlatforms),
    activityDays: strings(activity.days),
    fromHour: text(activity.fromHour),
    toHour: text(activity.toHour),
    contentEngagement: Array.isArray(value.contentEngagement)
      ? value.contentEngagement.filter((item): item is string => typeof item === 'string')
      : [],
  }
}

const contentLanguages = z
  .unknown()
  .optional()
  .transform((value): ContentLanguage[] =>
    records(value).map((item) => ({
      code: text(item.code),
      level: LANGUAGE_LEVELS.includes(item.level as never) ? (item.level as ContentLanguage['level']) : 'basic',
      name: text(item.name),
    })),
  )

export const registrationSchema = z
  .object({
    id: z.number(),
    isCurrent: jsonBool,
    firstName: jsonString,
    lastName: jsonString,
    birthDate: jsonDate,
    birthPlace: jsonString,
    nationalId: jsonString,
    entityType: maybeEnum(ENTITY_TYPES),
    displayName: jsonString,
    primaryCategories: jsonStrings,
    secondaryCategories: jsonStrings,
    contentLanguages,
    addressLanguages: jsonStrings,
    phone: jsonString,
    phoneWhatsapp: jsonMaybeBool,
    whatsapp: jsonString,
    email: jsonString,
    managerPhone: jsonString,
    managerPhoneWhatsapp: jsonMaybeBool,
    managerEmail: jsonString,
    backupPhone: jsonString,
    deliveryAddress: jsonString,
    bio: jsonString,
    audience: z.unknown().optional().transform(audienceFrom),
    contentTypes: jsonStrings,
    acceptedTerms: jsonBool,
    acceptedPrivacy: jsonBool,
    country: jsonString,
    profileImageUrl: z.unknown().optional().transform((value) => (typeof value === 'string' ? value : null)),
    verificationStatus: jsonEnum(VERIFICATION_STATUSES, 'unknown'),
    submittedAt: jsonDate,
    updatedAt: jsonDate,
  })
  .transform(
    (json): Registration => ({
      id: json.id,
      isCurrent: json.isCurrent,
      personal: {
        kind: 'personal',
        firstName: json.firstName,
        lastName: json.lastName,
        nationalId: json.nationalId,
        birthDate: json.birthDate,
        birthPlace: json.birthPlace,
        entityType: json.entityType,
      },
      profile: {
        kind: 'profile',
        displayName: json.displayName,
        primaryCategories: json.primaryCategories,
        secondaryCategories: json.secondaryCategories,
        contentLanguages: json.contentLanguages,
        addressLanguages: json.addressLanguages,
      },
      contact: {
        kind: 'contact',
        phone: json.phone,
        phoneWhatsapp: json.phoneWhatsapp,
        whatsapp: json.whatsapp,
        email: json.email,
        managerPhone: json.managerPhone,
        managerPhoneWhatsapp: json.managerPhoneWhatsapp,
        managerEmail: json.managerEmail,
        backupPhone: json.backupPhone,
        deliveryAddress: json.deliveryAddress,
      },
      optional: { kind: 'optional', bio: json.bio, audience: json.audience, contentTypes: json.contentTypes },
      consents: { kind: 'consents', acceptedTerms: json.acceptedTerms, acceptedPrivacy: json.acceptedPrivacy },
      country: json.country,
      status: json.verificationStatus,
      profileImageUrl: json.profileImageUrl,
      submittedAt: json.submittedAt,
      updatedAt: json.updatedAt,
    }),
  )

export const socialAccountSchema = z
  .object({
    id: z.number(),
    platform: jsonEnum(SOCIAL_PLATFORMS, 'other'),
    facebookAccountType: maybeEnum(FACEBOOK_ACCOUNT_TYPES),
    url: jsonString,
    accountName: jsonString,
    username: jsonString,
    followers: jsonInt,
    avatarUrl: jsonString,
    source: jsonEnum(SOCIAL_SOURCES, 'manual'),
    lastSyncedAt: jsonDate,
    verified: jsonBool,
    hasScreenshot: jsonBool,
    linked: jsonBool,
    audience: platformAudience,
  })
  .transform((json): SocialAccount => json)

export const linkingOptionsSchema = z
  .object({ enabled: jsonBool, platforms: jsonStrings })
  .transform((json): LinkingOptions => ({ enabled: json.enabled, platforms: json.platforms.filter(isPlatform) }))

export const connectSessionSchema = z
  .object({ userId: jsonString, token: jsonString, environment: jsonString, workPlatformId: jsonString })
  .transform((json): PhylloSession => ({ ...json, workPlatformId: json.workPlatformId === '' ? null : json.workPlatformId }))

export const portfolioItemSchema = z
  .object({
    id: z.number(),
    title: jsonString,
    description: jsonString,
    link: jsonString,
    fileName: jsonString,
    fileUrl: z.unknown().optional().transform((value) => (typeof value === 'string' ? value : null)),
  })
  .transform((json): PortfolioItem => json)

export const registrationDocumentSchema = z
  .object({
    id: z.number(),
    type: jsonEnum(DOCUMENT_TYPES, 'other'),
    financialAccountId: jsonOptionalInt,
    fileName: jsonString,
    verified: jsonBool,
    checkStatus: jsonEnum(DOCUMENT_CHECKS, 'notChecked'),
    extracted: z.unknown().optional(),
    downloadUrl: jsonString,
    createdAt: jsonDate,
  })
  .transform(
    (json): RegistrationDocument => ({
      id: json.id,
      type: json.type,
      financialAccountId: json.financialAccountId,
      fileName: json.fileName,
      verified: json.verified,
      check: json.checkStatus,
      scanned: scannedFieldsSchema.parse(json.extracted),
      downloadUrl: json.downloadUrl,
      createdAt: json.createdAt,
    }),
  )

export const meetingSchema = z
  .object({
    id: z.number(),
    contextId: jsonInt,
    scheduledAt: jsonDate,
    status: jsonEnum(MEETING_STATUSES, 'unknown'),
  })
  .transform(
    (json): VerificationMeeting => ({
      id: json.id,
      contextId: json.contextId,
      scheduledAt: json.scheduledAt ?? new Date(),
      status: json.status,
    }),
  )
