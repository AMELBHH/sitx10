import { err } from '~/core/utils/result'
import type { FreelancerService } from '~/features/freelancer-registration/services/freelancer.service'
import type { FreelancerSection } from '~/features/freelancer-registration/types/freelancer.types'
import { cleanFreelancerSection } from '~/features/freelancer-registration/usecases/clean-freelancer-section'

export const createSaveFreelancerSectionUseCase =
  (service: FreelancerService) => async (input: { id: number | null; section: FreelancerSection }) => {
    const cleaned = cleanFreelancerSection(input.section)
    if (!cleaned.ok) {
      return err(cleaned.failure)
    }
    return input.id === null ? service.create(cleaned.value) : service.saveSection(input.id, cleaned.value)
  }
