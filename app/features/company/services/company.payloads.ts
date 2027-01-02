import type { FinancialAccount } from '~/core/registration/registration.types'
import { formatDay } from '~/core/utils/schema'
import type { BusinessType, CompanySection } from '~/features/company/types/company.types'

export const typePayload = (type: BusinessType) => ({ businessType: type })

export const sectionPayload = (section: CompanySection): Record<string, unknown> => {
  switch (section.kind) {
    case 'personal':
      return {
        firstName: section.firstName,
        lastName: section.lastName,
        nationalId: section.nationalId,
        birthDate: formatDay(section.birthDate),
        role: section.role,
        roleOther: section.roleOther,
      }
    case 'business':
      return {
        accountName: section.accountName,
        companyName: section.companyName,
        branch: section.branch,
        accountNameSource: section.accountNameSource,
        wilaya: section.wilaya,
        address: section.address,
        registrationNumber: section.registrationNumber,
        ns: section.ns,
        nif: section.nif,
        capital: section.capital,
      }
    case 'presence':
      return {
        bio: section.bio,
        activityAreas: section.activityAreas,
        activityOther: section.activityOther,
        marketingPages: section.marketingPages.map((page) => ({
          url: page.url,
          ...(page.accountName !== '' ? { accountName: page.accountName } : {}),
          ...(page.followers !== null ? { followers: page.followers } : {}),
        })),
      }
    case 'contact':
      return {
        accountPhoneWhatsapp: section.accountPhoneWhatsapp,
        phone: section.phone,
        phoneWhatsapp: section.phoneWhatsapp,
        whatsapp: section.whatsapp,
        phone2: section.phone2,
        email: section.email,
        officialEmail: section.officialEmail,
      }
    case 'consents':
      return { acceptedTerms: section.acceptedTerms, acceptedPrivacy: section.acceptedPrivacy }
  }
}

export const financialAccountPayload = (account: FinancialAccount) => ({
  institutionName: account.institutionName,
  accountNumber: account.accountNumber,
  ...(account.accountKey !== '' ? { accountKey: account.accountKey } : {}),
})
