import { defineStore } from 'pinia'
import { z } from 'zod'
import { useApi } from '~/core/api/use-api'
import { ApiEndpoints } from '~/core/api/endpoints'
import { jsonString } from '~/core/utils/schema'
import { CATEGORIES } from '~/features/influencer-registration/registration.catalog'
import { categoryKey } from '~/features/influencer-registration/registration.labels'

export interface CatalogCategory {
  code: string
  labels: Record<string, string>
}

const categoriesSchema = z.array(
  z
    .object({ code: jsonString, labelAr: jsonString, labelEn: jsonString, labelFr: jsonString })
    .transform((json): CatalogCategory => ({
      code: json.code,
      labels: { ar: json.labelAr, en: json.labelEn, fr: json.labelFr },
    })),
)

export const useCategoryCatalog = defineStore('category-catalog', () => {
  const api = useApi()
  const { t, te, locale } = useI18n()
  const items = shallowRef<CatalogCategory[] | null>(null)
  let loading: Promise<void> | null = null

  const load = () => {
    if (items.value !== null) {
      return Promise.resolve()
    }
    loading ??= (async () => {
      try {
        items.value = categoriesSchema.parse(await api.get(ApiEndpoints.categories, { auth: false }))
      } catch {
        loading = null
      }
    })()
    return loading
  }

  const codes = computed((): readonly string[] => items.value?.map((item) => item.code) ?? CATEGORIES)

  const label = (code: string) => {
    const labels = items.value?.find((item) => item.code === code)?.labels
    const fromCatalog = labels?.[locale.value] || labels?.ar
    if (fromCatalog) {
      return fromCatalog
    }
    const key = categoryKey(code)
    return te(key) ? t(key) : code
  }

  return { items, codes, load, label }
})
