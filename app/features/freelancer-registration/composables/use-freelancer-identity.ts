import { useFreelancerStore } from '~/features/freelancer-registration/stores/freelancer.store'

export const useFreelancerIdentity = (options: { readonly details?: boolean } = {}) => {
  const freelancer = useFreelancerStore()
  const detailed = ref(!options.details)

  const fetch = async () => {
    if (!freelancer.loaded) {
      await freelancer.load()
    }
    if (!detailed.value && freelancer.loaded) {
      await freelancer.loadDetails()
      detailed.value = freelancer.didSucceed('loadDetails')
    }
  }

  onMounted(fetch)

  const name = computed(() => {
    const current = freelancer.registration
    const displayName = current?.displayName.trim() ?? ''
    if (displayName !== '') {
      return displayName
    }
    const fullName = [current?.personal.firstName, current?.personal.lastName].filter(Boolean).join(' ').trim()
    return fullName !== '' ? fullName : (freelancer.account?.fullName ?? '')
  })

  const photo = computed(() => freelancer.registration?.profileImageUrl ?? null)
  const ready = computed(() => freelancer.loaded && detailed.value)
  const failure = computed(() =>
    freelancer.didFail('load') || freelancer.didFail('loadDetails') ? freelancer.failure : null,
  )

  return { name, photo, ready, failure, reload: fetch }
}
