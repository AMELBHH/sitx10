import { checkUpload } from '~/core/registration/registration.cleaning'
import { FILE_RULES } from '~/core/utils/file-rules'
import { err } from '~/core/utils/result'
import type { CompanyService } from '~/features/company/services/company.service'

export const createReadCompanyFinancialDocumentUseCase = (service: CompanyService) => async (file: File) => {
  const failure = checkUpload(file, FILE_RULES.documents)
  return failure ? err(failure) : service.readFinancialDocument(file)
}
