import { FreelancerRoutes } from '~/features/freelancer-registration/freelancer.routes'
import { useFreelancerStore } from '~/features/freelancer-registration/stores/freelancer.store'

export const useFreelancerGateGuard = () => {
  const freelancer = useFreelancerStore()
  onMounted(() => {
    if (!freelancer.loaded) {
      navigateTo(FreelancerRoutes.gate, { replace: true })
    }
  })
  return freelancer
}
