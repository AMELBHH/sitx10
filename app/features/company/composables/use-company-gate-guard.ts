import { CompanyRoutes } from '~/features/company/company.routes'
import { useCompanyStore } from '~/features/company/stores/company.store'

export const useCompanyGateGuard = () => {
  const company = useCompanyStore()
  onMounted(() => {
    if (!company.loaded) {
      navigateTo(CompanyRoutes.gate, { replace: true })
    }
  })
  return company
}
