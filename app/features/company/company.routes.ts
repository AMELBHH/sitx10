import type { CompanyProfile } from '~/features/company/types/company.types'

export const CompanyRoutes = {
  gate: '/company-registration',
  form: '/company-registration/form',
  status: '/company-registration/status',
  advertiserHome: '/advertiser/home',
} as const

export const companyDestinationFor = (profile: CompanyProfile | null): string => {
  switch (profile?.status) {
    case undefined:
    case 'draft':
    case 'needsChanges':
      return CompanyRoutes.form
    case 'rejected':
      return CompanyRoutes.status
    default:
      return CompanyRoutes.advertiserHome
  }
}
