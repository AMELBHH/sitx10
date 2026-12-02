import type { TokenStorage } from '~/core/auth/token-storage'

export const useTokenStorage = (): TokenStorage => useNuxtApp().$tokens
