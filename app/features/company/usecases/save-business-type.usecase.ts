import type { CompanyService } from '~/features/company/services/company.service'
import type { BusinessType } from '~/features/company/types/company.types'

export const createSaveBusinessTypeUseCase =
  (service: CompanyService) => (input: { type: BusinessType; exists: boolean }) =>
    input.exists ? service.updateType(input.type) : service.create(input.type)
