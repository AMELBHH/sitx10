import { validationFailure } from '~/core/errors/failures'
import { cleanPhone, invalid, oneLine } from '~/core/registration/registration.cleaning'
import { err, ok } from '~/core/utils/result'
import type { Result } from '~/core/utils/result'
import { unbalancedGroups } from '~/features/influencer-registration/registration.access'
import {
  MAX_AD_CONTENT_TYPES,
  MAX_ADDRESS_LANGUAGES,
  MAX_TOP_PLATFORMS,
  OTHER_LANGUAGE,
} from '~/features/influencer-registration/registration.catalog'
import type {
  ContactInfo,
  OptionalInfo,
  ProfileInfo,
  RegistrationSection,
  Shares,
} from '~/features/influencer-registration/types/registration.types'

const digits = (value: string) => value.replace(/\D/g, '')

const positive = (shares: Shares): Shares => Object.fromEntries(Object.entries(shares).filter(([, value]) => value > 0))

const cleanProfile = (profile: ProfileInfo): Result<RegistrationSection> => {
  if (profile.primaryCategories.length === 0) {
    return err(invalid('primaryCategories', 'required'))
  }
  if (profile.contentLanguages.length === 0) {
    return err(invalid('contentLanguages', 'required'))
  }
  if (profile.addressLanguages.length === 0) {
    return err(invalid('addressLanguages', 'required'))
  }
  const languages = profile.contentLanguages.map((language) => ({
    code: language.code,
    level: language.level,
    name: language.code === OTHER_LANGUAGE ? language.name.trim() : '',
  }))
  if (languages.some((language) => language.code === OTHER_LANGUAGE && language.name === '')) {
    return err(invalid('contentLanguages', 'otherName'))
  }
  return ok({
    kind: 'profile',
    displayName: profile.displayName.trim(),
    primaryCategories: profile.primaryCategories,
    secondaryCategories: profile.secondaryCategories.filter((category) => !profile.primaryCategories.includes(category)),
    contentLanguages: languages,
    addressLanguages: profile.addressLanguages.slice(0, MAX_ADDRESS_LANGUAGES),
  })
}

const cleanOptional = (info: OptionalInfo): Result<RegistrationSection> => {
  const groups = unbalancedGroups(info.audience)
  if (groups.length > 0) {
    return err(validationFailure({ audience: groups }))
  }
  const audience = info.audience
  return ok({
    kind: 'optional',
    bio: info.bio.trim(),
    contentTypes: info.contentTypes.slice(0, MAX_AD_CONTENT_TYPES),
    audience: {
      countries: audience.countries
        .filter((country) => country.country !== '' && country.percent > 0)
        .map((country) => ({ country: country.country, percent: country.percent, regions: positive(country.regions) })),
      gender: positive(audience.gender),
      ages: positive(audience.ages),
      languages: positive(audience.languages),
      topPlatforms: audience.topPlatforms.slice(0, MAX_TOP_PLATFORMS),
      activityDays: audience.activityDays,
      fromHour: audience.fromHour,
      toHour: audience.toHour,
      contentEngagement: audience.contentEngagement,
    },
  })
}

const cleanContact = (section: ContactInfo): ContactInfo => {
  const phone = cleanPhone(section.phone)
  const managerPhone = cleanPhone(section.managerPhone)
  return {
    kind: 'contact',
    phone,
    phoneWhatsapp: section.phoneWhatsapp,
    whatsapp: section.phoneWhatsapp ? phone : section.managerPhoneWhatsapp ? managerPhone : '',
    email: section.email.trim().toLowerCase(),
    managerPhone,
    managerPhoneWhatsapp: section.managerPhoneWhatsapp,
    managerEmail: section.managerEmail.trim().toLowerCase(),
    backupPhone: cleanPhone(section.backupPhone),
    deliveryAddress: oneLine(section.deliveryAddress),
  }
}

export const cleanRegistrationSection = (section: RegistrationSection): Result<RegistrationSection> => {
  switch (section.kind) {
    case 'personal':
      return ok({
        kind: 'personal',
        firstName: section.firstName.trim(),
        lastName: section.lastName.trim(),
        nationalId: digits(section.nationalId),
        birthDate: section.birthDate,
        birthPlace: section.birthPlace.trim(),
        entityType: section.entityType,
      })
    case 'profile':
      return cleanProfile(section)
    case 'contact':
      return ok(cleanContact(section))
    case 'optional':
      return cleanOptional(section)
    case 'consents':
      return section.acceptedTerms && section.acceptedPrivacy ? ok(section) : err(invalid('consents', 'required'))
  }
}
