import type { ApiClient } from '~/core/api/api-client'

export const useApi = (): ApiClient => useNuxtApp().$api
