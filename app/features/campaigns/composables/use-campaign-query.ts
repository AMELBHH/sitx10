export const useCampaignQuery = <const T extends readonly string[]>(filters: T, fallback: T[number]) => {
  const route = useRoute()
  const router = useRouter()

  const isFilter = (value: unknown): value is T[number] => (filters as readonly unknown[]).includes(value)

  const filter = computed<T[number]>({
    get: () => (isFilter(route.query.filter) ? route.query.filter : fallback),
    set: (value) => {
      router.replace({ query: { ...route.query, filter: value === fallback ? undefined : value } })
    },
  })

  const query = ref(typeof route.query.q === 'string' ? route.query.q : '')

  watch(query, (value) => {
    const text = value.trim()
    router.replace({ query: { ...route.query, q: text === '' ? undefined : text } })
  })

  return { filter, query }
}
