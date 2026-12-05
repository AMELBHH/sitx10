import { useCompanyStore } from '~/features/company/stores/company.store'

export const useCompanyIdentity = (options: { readonly details?: boolean } = {}) => {
  const company = useCompanyStore()
  const detailed = ref(!options.details)

  const fetch = async () => {
    if (!company.loaded) {
      await company.load()
    }
    if (!detailed.value && company.loaded) {
      await company.loadDetails()
      detailed.value = company.didSucceed('loadDetails')
    }
  }

  onMounted(fetch)

  const name = computed(() => {
    const profile = company.profile
    if (profile === null) {
      return ''
    }
    return [profile.displayName, profile.business.accountName, profile.business.companyName].find((value) => value.trim() !== '') ?? ''
  })

  const companyName = computed(() => company.profile?.business.companyName.trim() || name.value)
  const photo = computed(() => company.profile?.profileImageUrl ?? null)
  const ready = computed(() => company.loaded && detailed.value)
  const failure = computed(() => (company.didFail('load') || company.didFail('loadDetails') ? company.failure : null))

  return { name, companyName, photo, ready, failure, reload: fetch }
}
