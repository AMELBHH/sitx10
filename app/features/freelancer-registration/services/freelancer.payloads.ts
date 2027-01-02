import type { FinancialAccount } from '~/core/registration/registration.types'
import { formatDay } from '~/core/utils/schema'
import type { FreelancerSection } from '~/features/freelancer-registration/types/freelancer.types'
import type { Shares } from '~/features/influencer-registration/types/registration.types'

const sharesPayload = (shares: Shares) => Object.entries(shares).map(([key, percent]) => ({ key, percent }))

export const sectionPayload = (section: FreelancerSection): Record<string, unknown> => {
  switch (section.kind) {
    case 'type':
      return { providerType: section.providerType ?? '' }
    case 'personal':
      return {
        firstName: section.firstName,
        lastName: section.lastName,
        birthDate: formatDay(section.birthDate),
        birthPlace: section.birthPlace,
        nationalId: section.nationalId,
        hasLegalDocument: section.hasLegalDocument,
        wilaya: section.wilaya,
        address: section.address,
      }
    case 'specialties':
      return { domains: section.domains.map((item) => ({ domain: item.domain, branches: item.branches })) }
    case 'experience':
      return { experienceYears: section.experienceYears ?? '' }
    case 'scope':
      return {
        serviceArea: {
          countries: section.countries.map((share) => ({
            country: share.country,
            percent: share.percent,
            regions: sharesPayload(share.regions),
          })),
          remote: section.remote,
        },
        bio: section.bio,
      }
    case 'contact':
      return {
        phone: section.phone,
        phoneWhatsapp: section.phoneWhatsapp,
        backupPhone: section.backupPhone,
        email: section.email,
        socialLinks: section.socialLinks,
      }
    case 'consents':
      return { acceptedTerms: section.acceptedTerms, acceptedPrivacy: section.acceptedPrivacy }
  }
}

export const financialAccountPayload = (account: FinancialAccount) => ({
  institutionName: account.institutionName,
  accountNumber: account.accountNumber,
  accountKey: account.accountKey,
})
