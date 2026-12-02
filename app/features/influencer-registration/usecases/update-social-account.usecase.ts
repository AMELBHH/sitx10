import type { RegistrationService } from '~/features/influencer-registration/services/registration.service'

export const createUpdateSocialAccountUseCase =
  (service: RegistrationService) => (input: { id: number; accountName: string; followers: number }) =>
    service.updateSocialAccount(input.id, input.accountName.trim(), input.followers)
