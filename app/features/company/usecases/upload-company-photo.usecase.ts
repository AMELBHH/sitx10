import { checkUpload } from '~/core/registration/registration.cleaning'
import { FILE_RULES } from '~/core/utils/file-rules'
import { err } from '~/core/utils/result'
import type { CompanyService } from '~/features/company/services/company.service'

export const createUploadCompanyPhotoUseCase = (service: CompanyService) => async (image: File) => {
  const failure = checkUpload(image, FILE_RULES.images)
  return failure ? err(failure) : service.uploadPhoto(image)
}
