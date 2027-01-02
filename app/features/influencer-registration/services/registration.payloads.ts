import type { FinancialAccount } from '~/core/registration/registration.types'
import { formatDay } from '~/core/utils/schema'
import type {
  Audience,
  PortfolioDraft,
  RegistrationSection,
  Shares,
} from '~/features/influencer-registration/types/registration.types'

const sharesPayload = (shares: Shares) => Object.entries(shares).map(([key, percent]) => ({ key, percent }))

export const audiencePayload = (audience: Audience) => ({
  countries: audience.countries.map((country) => ({
    country: country.country,
    percent: country.percent,
    regions: sharesPayload(country.regions),
  })),
  gender: sharesPayload(audience.gender),
  ages: sharesPayload(audience.ages),
  languages: sharesPayload(audience.languages),
  topPlatforms: audience.topPlatforms,
  activity: { days: audience.activityDays, fromHour: audience.fromHour, toHour: audience.toHour },
  contentEngagement: audience.contentEngagement,
})

export const sectionPayload = (section: RegistrationSection): Record<string, unknown> => {
  switch (section.kind) {
    case 'personal':
      return {
        firstName: section.firstName,
        lastName: section.lastName,
        birthDate: formatDay(section.birthDate),
        birthPlace: section.birthPlace,
        nationalId: section.nationalId,
        entityType: section.entityType ?? '',
      }
    case 'profile':
      return {
        displayName: section.displayName,
        primaryCategories: section.primaryCategories,
        secondaryCategories: section.secondaryCategories,
        contentLanguages: section.contentLanguages.map((language) => ({
          code: language.code,
          level: language.level,
          ...(language.name !== '' ? { name: language.name } : {}),
        })),
        addressLanguages: section.addressLanguages,
      }
    case 'contact':
      return {
        phone: section.phone,
        phoneWhatsapp: section.phoneWhatsapp,
        whatsapp: section.whatsapp,
        email: section.email,
        managerPhone: section.managerPhone,
        managerPhoneWhatsapp: section.managerPhoneWhatsapp,
        managerEmail: section.managerEmail,
        backupPhone: section.backupPhone,
        deliveryAddress: section.deliveryAddress,
      }
    case 'optional':
      return { bio: section.bio, audience: audiencePayload(section.audience), contentTypes: section.contentTypes }
    case 'consents':
      return { acceptedTerms: section.acceptedTerms, acceptedPrivacy: section.acceptedPrivacy }
  }
}

export const portfolioPayload = (item: PortfolioDraft): Record<string, string> => ({
  title: item.title,
  description: item.description,
  ...(item.link !== '' ? { link: item.link } : {}),
})

export const financialAccountPayload = (account: FinancialAccount) => ({
  institutionName: account.institutionName,
  accountNumber: account.accountNumber,
  accountKey: account.accountKey,
})
