import type { Registration } from '~/features/influencer-registration/types/registration.types'

export const RegistrationRoutes = {
  gate: '/influencer-registration',
  form: '/influencer-registration/form',
  status: '/influencer-registration/status',
  optional: '/influencer-registration/optional',
  creatorHome: '/creator/home',
} as const

export const registrationDestinationFor = (registration: Registration | null) => {
  const status = registration?.status
  if (status === undefined || status === 'draft') {
    return RegistrationRoutes.form
  }
  if (status === 'needsChanges' || status === 'rejected') {
    return RegistrationRoutes.status
  }
  return RegistrationRoutes.creatorHome
}
