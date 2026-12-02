import { RegistrationRoutes } from '~/features/influencer-registration/registration.routes'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'

export const useRegistrationGateGuard = () => {
  const registration = useRegistrationStore()
  onMounted(() => {
    if (!registration.loaded) {
      navigateTo(RegistrationRoutes.gate, { replace: true })
    }
  })
  return registration
}
