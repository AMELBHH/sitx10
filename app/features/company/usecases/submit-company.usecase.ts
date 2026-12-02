import { invalid } from '~/core/registration/registration.cleaning'
import { err } from '~/core/utils/result'
import type { Result } from '~/core/utils/result'
import type { CompanyService } from '~/features/company/services/company.service'
import type { CompanyConsents, CompanyProfile } from '~/features/company/types/company.types'

export const createSubmitCompanyUseCase =
  (service: CompanyService) =>
  async (input: { consents: CompanyConsents; consentsSaved: boolean }): Promise<Result<CompanyProfile>> => {
    if (!input.consents.acceptedTerms || !input.consents.acceptedPrivacy) {
      return err(invalid('consents', 'required'))
    }
    if (!input.consentsSaved) {
      const saved = await service.saveSection(input.consents)
      if (!saved.ok) {
        return err(saved.failure)
      }
    }
    return service.submit()
  }
