import { z } from 'zod'
import { VERIFICATION_STATUSES } from '~/core/enums/verification-status'
import { scannedFieldsSchema } from '~/core/registration/registration.schemas'
import { DOCUMENT_CHECKS } from '~/core/registration/registration.types'
import { jsonBool, jsonDate, jsonEnum, jsonMaybeBool, jsonOptionalInt, jsonString } from '~/core/utils/schema'
import {
  EXPERIENCE_YEARS,
  FREELANCER_DOCUMENT_TYPES,
  PROVIDER_TYPES,
  SOCIAL_LINK_PLATFORMS,
} from '~/features/freelancer-registration/types/freelancer.types'
import type {
  DomainChoice,
  FreelanceDomain,
  FreelancerDocument,
  FreelancerPortfolioItem,
  FreelancerRegistration,
  SocialLinks,
} from '~/features/freelancer-registration/types/freelancer.types'
import type { CountryShare, Shares } from '~/features/influencer-registration/types/registration.types'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const records = (value: unknown) => (Array.isArray(value) ? value.filter(isRecord) : [])

const number = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : 0)

const text = (value: unknown) => (typeof value === 'string' ? value : '')

const maybeEnum = <const T extends readonly string[]>(values: T) =>
  z
    .unknown()
    .optional()
    .transform((value): T[number] | null => (values.includes(value as T[number]) ? (value as T[number]) : null))

const sharesFrom = (value: unknown): Shares =>
  Object.fromEntries(records(value).map((item) => [String(item.key), number(item.percent)]))

const domainsFrom = (value: unknown): DomainChoice[] =>
  records(value).map((item) => ({
    domain: text(item.domain),
    branches: Array.isArray(item.branches) ? item.branches.map((branch) => String(branch)) : [],
  }))

const areaFrom = (value: unknown): { countries: CountryShare[]; remote: boolean } => {
  const area = isRecord(value) ? value : {}
  return {
    countries: records(area.countries).map((item) => ({
      country: text(item.country),
      percent: number(item.percent),
      regions: sharesFrom(item.regions),
    })),
    remote: area.remote === true,
  }
}

const linksFrom = (value: unknown): SocialLinks => {
  const links = isRecord(value) ? value : {}
  return Object.fromEntries(
    SOCIAL_LINK_PLATFORMS.flatMap((platform) => (text(links[platform]) !== '' ? [[platform, text(links[platform])]] : [])),
  )
}

const urlOrNull = z.unknown().optional().transform((value) => (typeof value === 'string' ? value : null))

const legalAnswer = z
  .unknown()
  .optional()
  .transform((value) => (typeof value === 'boolean' ? value : null))

export const freelancerSchema = z
  .object({
    id: z.number(),
    isCurrent: jsonBool,
    providerType: maybeEnum(PROVIDER_TYPES),
    firstName: jsonString,
    lastName: jsonString,
    birthDate: jsonDate,
    birthPlace: jsonString,
    nationalId: jsonString,
    country: jsonString,
    displayName: jsonString,
    hasLegalDocument: legalAnswer,
    wilaya: jsonString,
    address: jsonString,
    profileImageUrl: urlOrNull,
    domains: z.unknown().optional().transform(domainsFrom),
    experienceYears: maybeEnum(EXPERIENCE_YEARS),
    serviceArea: z.unknown().optional().transform(areaFrom),
    bio: jsonString,
    phone: jsonString,
    phoneWhatsapp: jsonMaybeBool,
    backupPhone: jsonString,
    email: jsonString,
    socialLinks: z.unknown().optional().transform(linksFrom),
    acceptedPrivacy: jsonBool,
    acceptedTerms: jsonBool,
    verificationStatus: jsonEnum(VERIFICATION_STATUSES, 'unknown'),
    submittedAt: jsonDate,
    updatedAt: jsonDate,
  })
  .transform(
    (json): FreelancerRegistration => ({
      id: json.id,
      isCurrent: json.isCurrent,
      type: { kind: 'type', providerType: json.providerType },
      personal: {
        kind: 'personal',
        firstName: json.firstName,
        lastName: json.lastName,
        nationalId: json.nationalId,
        birthDate: json.birthDate,
        birthPlace: json.birthPlace,
        hasLegalDocument: json.hasLegalDocument,
        wilaya: json.wilaya,
        address: json.address,
      },
      specialties: { kind: 'specialties', domains: json.domains },
      experience: { kind: 'experience', experienceYears: json.experienceYears },
      scope: { kind: 'scope', countries: json.serviceArea.countries, remote: json.serviceArea.remote, bio: json.bio },
      contact: {
        kind: 'contact',
        phone: json.phone,
        phoneWhatsapp: json.phoneWhatsapp,
        backupPhone: json.backupPhone,
        email: json.email,
        socialLinks: json.socialLinks,
      },
      consents: { kind: 'consents', acceptedTerms: json.acceptedTerms, acceptedPrivacy: json.acceptedPrivacy },
      country: json.country,
      displayName: json.displayName,
      status: json.verificationStatus,
      profileImageUrl: json.profileImageUrl,
      submittedAt: json.submittedAt,
      updatedAt: json.updatedAt,
    }),
  )

export const freelancerDocumentSchema = z
  .object({
    id: z.number(),
    type: jsonEnum(FREELANCER_DOCUMENT_TYPES, 'other'),
    financialAccountId: jsonOptionalInt,
    fileName: jsonString,
    checkStatus: jsonEnum(DOCUMENT_CHECKS, 'notChecked'),
    extracted: z.unknown().optional(),
    downloadUrl: jsonString,
    createdAt: jsonDate,
  })
  .transform(
    (json): FreelancerDocument => ({
      id: json.id,
      type: json.type,
      financialAccountId: json.financialAccountId,
      fileName: json.fileName,
      check: json.checkStatus,
      scanned: scannedFieldsSchema.parse(json.extracted),
      downloadUrl: json.downloadUrl,
      createdAt: json.createdAt,
    }),
  )

export const portfolioItemSchema = z
  .object({ id: z.number(), link: jsonString, fileName: jsonString, fileUrl: urlOrNull })
  .transform((json): FreelancerPortfolioItem => json)

const labelsOf = (json: { labelAr: string; labelEn: string; labelFr: string }) => ({
  ar: json.labelAr,
  en: json.labelEn,
  fr: json.labelFr,
})

const branchSchema = z
  .object({ code: jsonString, labelAr: jsonString, labelEn: jsonString, labelFr: jsonString })
  .transform((json) => ({ code: json.code, labels: labelsOf(json) }))

export const freelanceDomainsSchema = z.array(
  z
    .object({
      code: jsonString,
      labelAr: jsonString,
      labelEn: jsonString,
      labelFr: jsonString,
      branches: z.array(branchSchema).catch([]),
    })
    .transform((json): FreelanceDomain => ({ code: json.code, labels: labelsOf(json), branches: json.branches })),
)
