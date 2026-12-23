import { deepEqual } from '~/core/utils/equal'
import { NATIONAL_ID_LENGTH, totals100 } from '~/features/influencer-registration/registration.catalog'
import type {
  Audience,
  ContactInfo,
  OptionalInfo,
  PersonalInfo,
  ProfileInfo,
  Registration,
  RegistrationSection,
  SocialAccount,
} from '~/features/influencer-registration/types/registration.types'

export const isPersonalComplete = (personal: PersonalInfo) =>
  personal.firstName !== ''
  && personal.lastName !== ''
  && personal.nationalId.length === NATIONAL_ID_LENGTH
  && personal.birthDate !== null
  && personal.birthPlace !== ''
  && personal.entityType !== null

export const isProfileComplete = (profile: ProfileInfo) =>
  profile.displayName !== ''
  && profile.primaryCategories.length > 0
  && profile.contentLanguages.length > 0
  && profile.addressLanguages.length > 0

export const isContactComplete = (contact: ContactInfo) => contact.phone !== '' && contact.whatsapp !== '' && contact.email !== ''

export const isRegistrationEditable = (registration: Registration) =>
  registration.status === 'draft' || registration.status === 'needsChanges'

export const canEditOptional = (registration: Registration) => registration.isCurrent && registration.status !== 'rejected'

export const hasSaved = (registration: Registration, section: RegistrationSection) =>
  deepEqual(registration[section.kind], section)

export const withOptionalFields = (registration: Registration, bio: string, contentTypes: readonly string[]): OptionalInfo => ({
  ...registration.optional,
  bio,
  contentTypes: [...contentTypes],
})

export const withoutImage = (registration: Registration): Registration => ({
  ...registration,
  profileImageUrl: null,
  updatedAt: new Date(),
})

const countryShares = (audience: Audience) =>
  Object.fromEntries(audience.countries.map((country) => [country.country, country.percent]))

export const overlayAudience = (current: Audience, scan: Audience): Audience => ({
  countries: scan.countries.length > 0 ? scan.countries : current.countries,
  gender: Object.keys(scan.gender).length > 0 ? scan.gender : current.gender,
  ages: Object.keys(scan.ages).length > 0 ? scan.ages : current.ages,
  languages: Object.keys(scan.languages).length > 0 ? scan.languages : current.languages,
  topPlatforms: current.topPlatforms,
  activityDays: current.activityDays,
  fromHour: current.fromHour,
  toHour: current.toHour,
  contentEngagement: scan.contentEngagement.length > 0 ? scan.contentEngagement : current.contentEngagement,
})

export const filledGroups = (audience: Audience) =>
  [
    audience.countries.length > 0,
    audience.countries.some((country) => Object.keys(country.regions).length > 0),
    Object.keys(audience.gender).length > 0,
    Object.keys(audience.ages).length > 0,
    Object.keys(audience.languages).length > 0,
    audience.contentEngagement.length > 0,
  ].filter(Boolean).length

export const unbalancedGroups = (audience: Audience) => [
  ...(totals100(countryShares(audience)) ? [] : ['countries']),
  ...(audience.countries.every((country) => totals100(country.regions)) ? [] : ['regions']),
  ...(totals100(audience.gender) ? [] : ['gender']),
  ...(totals100(audience.ages) ? [] : ['ages']),
  ...(totals100(audience.languages) ? [] : ['languages']),
]

export const isAudienceEmpty = (audience: Audience) =>
  audience.countries.length === 0
  && Object.keys(audience.gender).length === 0
  && Object.keys(audience.ages).length === 0
  && Object.keys(audience.languages).length === 0
  && audience.topPlatforms.length === 0
  && audience.activityDays.length === 0
  && audience.contentEngagement.length === 0

export const isAutoAccount = (account: SocialAccount) => account.source === 'auto'

export const needsDetails = (account: SocialAccount) =>
  !isAutoAccount(account) && (account.accountName === '' || account.followers === 0)
