import type { FreelancerRegistration } from '~/features/freelancer-registration/types/freelancer.types'

export const FreelancerRoutes = {
  gate: '/freelancer-registration',
  form: '/freelancer-registration/form',
  status: '/freelancer-registration/status',
  home: '/freelancer/home',
} as const

export const freelancerDestinationFor = (registration: FreelancerRegistration | null) => {
  const status = registration?.status
  if (status === undefined || status === 'draft') {
    return FreelancerRoutes.form
  }
  if (status === 'needsChanges' || status === 'rejected') {
    return FreelancerRoutes.status
  }
  return FreelancerRoutes.home
}
