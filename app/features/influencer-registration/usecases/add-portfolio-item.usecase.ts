import { checkUpload, invalid } from '~/core/registration/registration.cleaning'
import { err } from '~/core/utils/result'
import { PORTFOLIO_FILE_RULES } from '~/features/influencer-registration/registration.catalog'
import type { RegistrationService } from '~/features/influencer-registration/services/registration.service'
import type { PortfolioDraft } from '~/features/influencer-registration/types/registration.types'

export const createAddPortfolioItemUseCase =
  (service: RegistrationService) => async (input: { registrationId: number; item: PortfolioDraft; file: File | null }) => {
    if (input.file !== null) {
      const failure = checkUpload(input.file, PORTFOLIO_FILE_RULES)
      if (failure) {
        return err(failure)
      }
    }
    else if (input.item.link.trim() === '') {
      return err(invalid('link', 'required'))
    }
    return service.addPortfolioItem(
      input.registrationId,
      { title: input.item.title.trim(), description: input.item.description.trim(), link: input.item.link.trim() },
      input.file,
    )
  }
