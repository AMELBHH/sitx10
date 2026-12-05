import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'

export const useInfluencerIdentity = (options: { readonly details?: boolean } = {}) => {
  const registration = useRegistrationStore()
  const detailed = ref(!options.details)

  const fetch = async () => {
    if (!registration.loaded) {
      await registration.load()
    }
    if (!detailed.value && registration.loaded) {
      await registration.loadDetails()
      detailed.value = registration.didSucceed('loadDetails')
    }
  }

  onMounted(fetch)

  const name = computed(() => {
    const current = registration.registration
    const displayName = current?.profile.displayName.trim() ?? ''
    if (displayName !== '') {
      return displayName
    }
    const fullName = [current?.personal.firstName, current?.personal.lastName].filter(Boolean).join(' ').trim()
    return fullName !== '' ? fullName : (registration.account?.fullName ?? '')
  })

  const photo = computed(() => registration.registration?.profileImageUrl ?? null)
  const ready = computed(() => registration.loaded && detailed.value)
  const failure = computed(() =>
    registration.didFail('load') || registration.didFail('loadDetails') ? registration.failure : null,
  )

  return { name, photo, ready, failure, reload: fetch }
}
