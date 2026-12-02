import { invalid } from '~/core/registration/registration.cleaning'
import { err } from '~/core/utils/result'
import type { RegistrationService } from '~/features/influencer-registration/services/registration.service'
import type { RegistrationSection } from '~/features/influencer-registration/types/registration.types'
import { cleanRegistrationSection } from '~/features/influencer-registration/usecases/clean-registration-section'

export const createSaveRegistrationSectionUseCase =
  (service: RegistrationService) => async (input: { id: number | null; section: RegistrationSection }) => {
    const cleaned = cleanRegistrationSection(input.section)
    if (!cleaned.ok) {
      return err(cleaned.failure)
    }
    if (input.id !== null) {
      return service.saveSection(input.id, cleaned.value)
    }
    return cleaned.value.kind === 'personal' ? service.create(cleaned.value) : err(invalid('registration', 'required'))
  }
