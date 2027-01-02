import { deepEqual } from '~/core/utils/equal'
import { MAX_BRANCHES } from '~/features/freelancer-registration/freelancer.catalog'
import type {
  ContactInfo,
  FreelancerRegistration,
  FreelancerSection,
  PersonalInfo,
  ScopeInfo,
  SpecialtiesInfo,
} from '~/features/freelancer-registration/types/freelancer.types'
import { NATIONAL_ID_LENGTH, totals100 } from '~/features/influencer-registration/registration.catalog'

export const isPersonalComplete = (personal: PersonalInfo) =>
  personal.firstName !== ''
  && personal.lastName !== ''
  && personal.nationalId.length === NATIONAL_ID_LENGTH
  && personal.birthDate !== null
  && personal.birthPlace !== ''
  && personal.hasLegalDocument !== null
  && (personal.hasLegalDocument === false || (personal.wilaya !== '' && personal.address !== ''))

export const isSpecialtiesComplete = (specialties: SpecialtiesInfo) =>
  specialties.domains.length > 0
  && specialties.domains.every((item) => item.branches.length > 0 && item.branches.length <= MAX_BRANCHES)

export const countriesBalanced = (scope: Pick<ScopeInfo, 'countries'>) =>
  totals100(Object.fromEntries(scope.countries.map((share) => [share.country, share.percent])))
  && scope.countries.every((share) => totals100(share.regions))

export const isScopeComplete = (scope: ScopeInfo) =>
  (scope.remote || scope.countries.length > 0) && countriesBalanced(scope) && scope.bio !== ''

export const isContactComplete = (contact: ContactInfo) => contact.phone !== '' && contact.email !== '' && contact.phoneWhatsapp !== null

export const isFreelancerEditable = (registration: FreelancerRegistration) =>
  registration.status === 'draft' || registration.status === 'needsChanges'

export const hasSaved = (registration: FreelancerRegistration, section: FreelancerSection) =>
  deepEqual(registration[section.kind], section)

export const withoutImage = (registration: FreelancerRegistration): FreelancerRegistration => ({
  ...registration,
  profileImageUrl: null,
  updatedAt: new Date(),
})
