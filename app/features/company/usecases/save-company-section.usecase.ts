import { err } from '~/core/utils/result'
import type { CompanyService } from '~/features/company/services/company.service'
import type { BusinessType, CompanySection } from '~/features/company/types/company.types'
import { cleanCompanySection } from '~/features/company/usecases/clean-company-section'

export const createSaveCompanySectionUseCase =
  (service: CompanyService) => async (input: { type: BusinessType; section: CompanySection }) => {
    const cleaned = cleanCompanySection(input.type, input.section)
    return cleaned.ok ? service.saveSection(cleaned.value) : err(cleaned.failure)
  }
