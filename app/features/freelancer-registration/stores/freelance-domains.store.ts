import { defineStore } from 'pinia'
import { useApi } from '~/core/api/use-api'
import { createFreelancerService } from '~/features/freelancer-registration/services/freelancer.service'
import type { FreelanceDomain } from '~/features/freelancer-registration/types/freelancer.types'

export const useFreelanceDomains = defineStore('freelance-domains', () => {
  const service = createFreelancerService(useApi())
  const { locale } = useI18n()
  const items = shallowRef<readonly FreelanceDomain[] | null>(null)
  const failed = ref(false)
  let loading: Promise<void> | null = null

  const load = () => {
    if (items.value !== null) {
      return Promise.resolve()
    }
    loading ??= (async () => {
      failed.value = false
      const result = await service.domains()
      if (result.ok) {
        items.value = result.value
      }
      else {
        failed.value = true
      }
      loading = null
    })()
    return loading
  }

  const pickLabel = (labels: Readonly<Record<string, string>> | undefined, fallback: string) =>
    labels?.[locale.value] || labels?.ar || fallback

  const domainOf = (code: string) => items.value?.find((item) => item.code === code) ?? null

  const domainLabel = (code: string) => pickLabel(domainOf(code)?.labels, code)

  const branchLabel = (domain: string, code: string) =>
    pickLabel(domainOf(domain)?.branches.find((branch) => branch.code === code)?.labels, code)

  return { items, failed, load, domainOf, domainLabel, branchLabel }
})
