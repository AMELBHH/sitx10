import { checkUpload, oneLine } from '~/core/registration/registration.cleaning'
import { FILE_RULES } from '~/core/utils/file-rules'
import { err } from '~/core/utils/result'
import type { CompanyService } from '~/features/company/services/company.service'
import type { CompanyUpload } from '~/features/company/types/company.types'

export const createUploadCompanyDocumentUseCase = (service: CompanyService) => async (upload: CompanyUpload) => {
  const failure = checkUpload(upload.file, FILE_RULES.documents)
  return failure ? err(failure) : service.uploadDocument({ ...upload, description: oneLine(upload.description) })
}
