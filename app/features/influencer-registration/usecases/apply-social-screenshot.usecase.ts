import { checkUpload } from '~/core/registration/registration.cleaning'
import { FILE_RULES } from '~/core/utils/file-rules'
import { err } from '~/core/utils/result'
import type { RegistrationService } from '~/features/influencer-registration/services/registration.service'

export const createApplySocialScreenshotUseCase =
  (service: RegistrationService) => async (input: { id: number; file: File }) => {
    const failure = checkUpload(input.file, FILE_RULES.images)
    return failure ? err(failure) : service.applySocialScreenshot(input.id, input.file)
  }
