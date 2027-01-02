import { cleanIdentifier, cleanPhone, invalid, oneLine } from '~/core/registration/registration.cleaning'
import { err, ok } from '~/core/utils/result'
import type { Result } from '~/core/utils/result'
import { maxActivities, OTHER_ACTIVITY, OTHER_ROLE, rolesFor } from '~/features/company/company.catalog'
import { NATIONAL_ID_LENGTH } from '~/features/influencer-registration/registration.catalog'
import type {
  BusinessType,
  CompanyBusiness,
  CompanyPersonal,
  CompanyPresence,
  CompanySection,
  MarketingPage,
} from '~/features/company/types/company.types'

const cleanPersonal = (type: BusinessType, personal: CompanyPersonal, registered: boolean): Result<CompanySection> => {
  if (!rolesFor(type).includes(personal.role)) {
    return err(invalid('role', 'required'))
  }
  const other = personal.role === OTHER_ROLE ? oneLine(personal.roleOther) : ''
  if (personal.role === OTHER_ROLE && other === '') {
    return err(invalid('roleOther', 'required'))
  }
  const nationalId = personal.nationalId.replace(/\D/g, '')
  if (nationalId.length !== NATIONAL_ID_LENGTH) {
    return err(invalid('nationalId', 'invalid'))
  }
  return ok({
    kind: 'personal',
    firstName: oneLine(personal.firstName),
    lastName: oneLine(personal.lastName),
    nationalId,
    birthDate: registered ? personal.birthDate : null,
    role: personal.role,
    roleOther: other,
  })
}

const cleanBusiness = (business: CompanyBusiness, registered: boolean): Result<CompanySection> => {
  const branch = registered ? oneLine(business.branch) : ''
  return ok({
    kind: 'business',
    accountName: registered ? '' : oneLine(business.accountName),
    companyName: registered ? oneLine(business.companyName) : '',
    branch,
    accountNameSource: registered && branch !== '' ? business.accountNameSource : 'company',
    wilaya: business.wilaya,
    address: oneLine(business.address),
    registrationNumber: registered ? cleanIdentifier(business.registrationNumber) : '',
    ns: registered ? cleanIdentifier(business.ns) : '',
    nif: registered ? cleanIdentifier(business.nif) : '',
    capital: business.capital,
  })
}

const cleanPresence = (type: BusinessType, presence: CompanyPresence): Result<CompanySection> => {
  if (presence.activityAreas.length === 0) {
    return err(invalid('activityAreas', 'required'))
  }
  if (presence.activityAreas.length > maxActivities(type)) {
    return err(invalid('activityAreas', 'tooMany'))
  }
  const hasOther = presence.activityAreas.includes(OTHER_ACTIVITY)
  const other = hasOther ? oneLine(presence.activityOther) : ''
  if (hasOther && other === '') {
    return err(invalid('activityOther', 'required'))
  }
  const seen = new Set<string>()
  const marketingPages: MarketingPage[] = []
  for (const page of presence.marketingPages) {
    const url = page.url.trim()
    if (url !== '' && !seen.has(url)) {
      seen.add(url)
      marketingPages.push({ ...page, url, accountName: oneLine(page.accountName) })
    }
  }
  return ok({
    kind: 'presence',
    bio: presence.bio.trim(),
    activityAreas: presence.activityAreas,
    activityOther: other,
    marketingPages,
  })
}

export const cleanCompanySection = (type: BusinessType, section: CompanySection): Result<CompanySection> => {
  const registered = type === 'registeredBusiness'
  switch (section.kind) {
    case 'personal':
      return cleanPersonal(type, section, registered)
    case 'business':
      return cleanBusiness(section, registered)
    case 'presence':
      return cleanPresence(type, section)
    case 'contact':
      return ok({
        kind: 'contact',
        accountPhoneWhatsapp: section.accountPhoneWhatsapp,
        phone: cleanPhone(section.phone),
        phoneWhatsapp: section.phoneWhatsapp,
        whatsapp: cleanPhone(section.whatsapp),
        phone2: registered ? cleanPhone(section.phone2) : '',
        email: section.email.trim().toLowerCase(),
        officialEmail: section.officialEmail.trim().toLowerCase(),
      })
    case 'consents':
      return ok(section)
  }
}
