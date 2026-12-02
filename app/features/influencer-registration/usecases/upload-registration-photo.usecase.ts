import { checkUpload } from '~/core/registration/registration.cleaning'
import { FILE_RULES } from '~/core/utils/file-rules'
import { err } from '~/core/utils/result'
import type { RegistrationService } from '~/features/influencer-registration/services/registration.service'

export const createUploadRegistrationPhotoUseCase =
  (service: RegistrationService) => async (input: { id: number; image: File }) => {
    const failure = checkUpload(input.image, FILE_RULES.images)
    return failure ? err(failure) : service.uploadPhoto(input.id, input.image)
  }
