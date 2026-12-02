import { useApi } from '~/core/api/use-api'
import { createMediaService } from '~/core/media/media.service'

const cache = new Map<string, string>()

export const useMediaUrl = (url: MaybeRefOrGetter<string | null | undefined>, cacheKey?: MaybeRefOrGetter<string | null | undefined>) => {
  const service = createMediaService(useApi())
  const src = ref<string | null>(null)
  const loading = ref(false)
  const failed = ref(false)

  watch(
    () => [toValue(url), toValue(cacheKey)] as const,
    async ([value, key]) => {
      failed.value = false
      if (!value) {
        src.value = null
        return
      }
      const id = key ?? value
      const cached = cache.get(id)
      if (cached) {
        src.value = cached
        return
      }
      loading.value = true
      const result = await service.load(value)
      loading.value = false
      if (toValue(url) !== value) {
        return
      }
      if (result.ok && result.value.size > 0) {
        const objectUrl = URL.createObjectURL(result.value)
        cache.set(id, objectUrl)
        src.value = objectUrl
        return
      }
      src.value = null
      failed.value = true
    },
    { immediate: true },
  )

  return { src, loading, failed }
}
