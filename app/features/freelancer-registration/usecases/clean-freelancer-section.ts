import { validationFailure } from '~/core/errors/failures'
import { cleanPhone, invalid, oneLine } from '~/core/registration/registration.cleaning'
import { err, ok } from '~/core/utils/result'
import type { Result } from '~/core/utils/result'
import { countriesBalanced } from '~/features/freelancer-registration/freelancer.access'
import { MAX_BRANCHES, MAX_DOMAINS } from '~/features/freelancer-registration/freelancer.catalog'
import type { FreelancerSection, SocialLinks } from '~/features/freelancer-registration/types/freelancer.types'
import type { Shares } from '~/features/influencer-registration/types/registration.types'

const positive = (shares: Shares): Shares => Object.fromEntries(Object.entries(shares).filter(([, value]) => value > 0))

const cleanLinks = (links: SocialLinks): SocialLinks =>
  Object.fromEntries(Object.entries(links).flatMap(([platform, url]) => (url && url.trim() !== '' ? [[platform, url.trim()]] : [])))

export const cleanFreelancerSection = (section: FreelancerSection): Result<FreelancerSection> => {
  switch (section.kind) {
    case 'type':
      return section.providerType === null ? err(invalid('providerType', 'required')) : ok(section)
    case 'personal': {
      const headquarters = section.hasLegalDocument === true
      return ok({
        ...section,
        firstName: oneLine(section.firstName),
        lastName: oneLine(section.lastName),
        nationalId: section.nationalId.replace(/\D/g, ''),
        birthPlace: oneLine(section.birthPlace),
        displayName: oneLine(section.displayName),
        wilaya: headquarters ? section.wilaya : '',
        address: headquarters ? oneLine(section.address) : '',
      })
    }
    case 'specialties': {
      if (section.domains.length === 0) {
        return err(invalid('domains', 'required'))
      }
      if (section.domains.length > MAX_DOMAINS || section.domains.some((item) => item.branches.length > MAX_BRANCHES)) {
        return err(invalid('domains', 'tooMany'))
      }
      return ok(section)
    }
    case 'experience':
      return section.experienceYears === null ? err(invalid('experienceYears', 'required')) : ok(section)
    case 'scope': {
      const countries = section.countries
        .filter((share) => share.percent > 0)
        .map((share) => ({ ...share, regions: positive(share.regions) }))
      if (!countriesBalanced({ countries })) {
        return err(validationFailure({ serviceArea: 'unbalanced' }))
      }
      if (!section.remote && countries.length === 0) {
        return err(invalid('serviceArea', 'required'))
      }
      return ok({ ...section, countries, bio: section.bio.trim() })
    }
    case 'contact':
      return ok({
        ...section,
        phone: cleanPhone(section.phone),
        backupPhone: cleanPhone(section.backupPhone),
        email: section.email.trim(),
        socialLinks: cleanLinks(section.socialLinks),
      })
    case 'consents':
      return ok(section)
  }
}
