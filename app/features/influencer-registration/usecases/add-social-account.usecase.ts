import { invalid } from '~/core/registration/registration.cleaning'
import { err } from '~/core/utils/result'
import type { RegistrationService } from '~/features/influencer-registration/services/registration.service'

const hostOf = (url: string) => {
  try {
    return new URL(url.includes('://') ? url : `https://${url}`).hostname
  }
  catch {
    return ''
  }
}

export const createAddSocialAccountUseCase =
  (service: RegistrationService) => async (input: { registrationId: number; url: string }) => {
    const url = input.url.trim()
    if (url === '' || !hostOf(url).includes('.')) {
      return err(invalid('url', 'invalid'))
    }
    return service.addSocialAccount(input.registrationId, url)
  }
