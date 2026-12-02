import { deepEqual } from '~/core/utils/equal'
import type { CompanyProfile, CompanySection } from '~/features/company/types/company.types'

export const isCompanyEditable = (profile: CompanyProfile) =>
  profile.status === 'draft' || profile.status === 'needsChanges'

export const isRegistered = (profile: CompanyProfile | null) => profile?.businessType === 'registeredBusiness'

export const hasSaved = (profile: CompanyProfile, section: CompanySection) => deepEqual(profile[section.kind], section)

export const withoutImage = (profile: CompanyProfile): CompanyProfile => ({
  ...profile,
  profileImageUrl: null,
  updatedAt: new Date(),
})
