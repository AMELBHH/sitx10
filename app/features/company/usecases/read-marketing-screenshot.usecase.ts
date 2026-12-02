import { checkUpload } from '~/core/registration/registration.cleaning'
import { FILE_RULES } from '~/core/utils/file-rules'
import { err } from '~/core/utils/result'
import type { CompanyService } from '~/features/company/services/company.service'

export const createReadMarketingScreenshotUseCase =
  (service: CompanyService) => async (input: { file: File; url: string }) => {
    const failure = checkUpload(input.file, FILE_RULES.images)
    return failure ? err(failure) : service.readMarketingScreenshot(input.file, input.url)
  }
