import { z } from 'zod'
import { VERIFICATION_STATUSES } from '~/core/enums/verification-status'
import { scannedFieldsSchema } from '~/core/registration/registration.schemas'
import { DOCUMENT_CHECKS, SOCIAL_PLATFORMS } from '~/core/registration/registration.types'
import { jsonBool, jsonDate, jsonEnum, jsonMaybeBool, jsonOptionalInt, jsonString, jsonStrings, jsonText } from '~/core/utils/schema'
import {
  ACCOUNT_NAME_SOURCES,
  BUSINESS_TYPES,
  COMPANY_DOCUMENT_TYPES,
  DOCUMENT_REVIEWS,
} from '~/features/company/types/company.types'
import type { CompanyDocument, CompanyProfile, MarketingPage, ScannedBusiness } from '~/features/company/types/company.types'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export const marketingPageSchema = z
  .object({
    url: jsonString,
    platform: jsonEnum(SOCIAL_PLATFORMS, 'website'),
    username: jsonString,
    accountName: jsonString,
    followers: jsonOptionalInt,
  })
  .transform((json): MarketingPage => json)

const businessType = z
  .unknown()
  .optional()
  .transform((value) => (BUSINESS_TYPES.includes(value as never) ? (value as (typeof BUSINESS_TYPES)[number]) : null))

export const companyProfileSchema = z
  .object({
    id: z.number(),
    businessType,
    firstName: jsonString,
    lastName: jsonString,
    nationalId: jsonString,
    birthDate: jsonDate,
    role: jsonString,
    roleOther: jsonString,
    accountName: jsonString,
    companyName: jsonString,
    branch: jsonString,
    accountNameSource: jsonEnum(ACCOUNT_NAME_SOURCES, 'company'),
    wilaya: jsonString,
    address: jsonString,
    registrationNumber: jsonString,
    ns: jsonString,
    nif: jsonString,
    capital: jsonOptionalInt,
    bio: jsonString,
    activityAreas: jsonStrings,
    activityOther: jsonString,
    marketingPages: z
      .unknown()
      .optional()
      .transform((value) => (Array.isArray(value) ? value.filter(isRecord).map((page) => marketingPageSchema.parse(page)) : [])),
    accountPhoneWhatsapp: jsonMaybeBool,
    phone: jsonString,
    phoneWhatsapp: jsonMaybeBool,
    whatsapp: jsonString,
    phone2: jsonString,
    email: jsonString,
    officialEmail: jsonString,
    acceptedTerms: jsonBool,
    acceptedPrivacy: jsonBool,
    displayName: jsonString,
    profileImageUrl: z.unknown().optional().transform((value) => (typeof value === 'string' && value !== '' ? value : null)),
    verificationStatus: jsonEnum(VERIFICATION_STATUSES, 'unknown'),
    submittedAt: jsonDate,
    updatedAt: jsonDate,
  })
  .transform(
    (json): CompanyProfile => ({
      id: json.id,
      businessType: json.businessType,
      personal: {
        kind: 'personal',
        firstName: json.firstName,
        lastName: json.lastName,
        nationalId: json.nationalId,
        birthDate: json.birthDate,
        role: json.role,
        roleOther: json.roleOther,
      },
      business: {
        kind: 'business',
        accountName: json.accountName,
        companyName: json.companyName,
        branch: json.branch,
        accountNameSource: json.accountNameSource,
        wilaya: json.wilaya,
        address: json.address,
        registrationNumber: json.registrationNumber,
        ns: json.ns,
        nif: json.nif,
        capital: json.capital,
      },
      presence: {
        kind: 'presence',
        bio: json.bio,
        activityAreas: json.activityAreas,
        activityOther: json.activityOther,
        marketingPages: json.marketingPages,
      },
      contact: {
        kind: 'contact',
        accountPhoneWhatsapp: json.accountPhoneWhatsapp,
        phone: json.phone,
        phoneWhatsapp: json.phoneWhatsapp,
        whatsapp: json.whatsapp,
        phone2: json.phone2,
        email: json.email,
        officialEmail: json.officialEmail,
      },
      consents: { kind: 'consents', acceptedTerms: json.acceptedTerms, acceptedPrivacy: json.acceptedPrivacy },
      displayName: json.displayName,
      profileImageUrl: json.profileImageUrl,
      status: json.verificationStatus,
      submittedAt: json.submittedAt,
      updatedAt: json.updatedAt,
    }),
  )

const scannedBusinessObject = z.object({
  registrationNumber: jsonText,
  companyName: jsonText,
  address: jsonText,
  wilaya: jsonText,
  capital: jsonOptionalInt,
  nis: jsonText,
  nif: jsonText,
  title: jsonText,
})

export const emptyScannedBusiness = (): ScannedBusiness => ({
  registrationNumber: '',
  companyName: '',
  address: '',
  wilaya: '',
  capital: null,
  ns: '',
  nif: '',
  title: '',
})

export const scannedBusinessSchema = z.unknown().transform((value): ScannedBusiness => {
  if (!isRecord(value)) {
    return emptyScannedBusiness()
  }
  const { nis, ...rest } = scannedBusinessObject.parse(value)
  return { ...rest, ns: nis }
})

export const companyDocumentSchema = z
  .object({
    id: z.number(),
    type: jsonEnum(COMPANY_DOCUMENT_TYPES, 'other'),
    fileName: jsonString,
    description: jsonString,
    financialAccountId: z.number().nullish().transform((value) => value ?? null),
    checkStatus: jsonEnum(DOCUMENT_CHECKS, 'notChecked'),
    extracted: z.unknown().optional(),
    reviewStatus: jsonEnum(DOCUMENT_REVIEWS, 'pending'),
    reviewReason: jsonString,
    downloadUrl: jsonString,
  })
  .transform(
    (json): CompanyDocument => ({
      id: json.id,
      type: json.type,
      fileName: json.fileName,
      description: json.description,
      financialAccountId: json.financialAccountId,
      check: json.checkStatus,
      scanned: scannedFieldsSchema.parse(json.extracted),
      business: scannedBusinessSchema.parse(json.extracted),
      review: json.reviewStatus,
      reviewReason: json.reviewReason,
      downloadUrl: json.downloadUrl,
    }),
  )

export const marketingReadSchema = z.object({ accountName: jsonText, followers: jsonOptionalInt })
