export type TokenStorage = {
  readonly access: () => string | null
  readonly refresh: () => string | null
  readonly hasSession: () => boolean
  readonly saveTokens: (tokens: { readonly access: string; readonly refresh: string }) => void
  readonly saveAccess: (access: string) => void
  readonly clear: () => void
}

const ONE_YEAR = 60 * 60 * 24 * 365

export const createCookieTokenStorage = (): TokenStorage => {
  const options = { maxAge: ONE_YEAR, sameSite: 'strict' as const, secure: !import.meta.dev, path: '/' }
  const access = useCookie<string | null>('x10_access', options)
  const refresh = useCookie<string | null>('x10_refresh', options)

  return {
    access: () => access.value ?? null,
    refresh: () => refresh.value ?? null,
    hasSession: () => Boolean(refresh.value),
    saveTokens: (tokens) => {
      access.value = tokens.access
      refresh.value = tokens.refresh
    },
    saveAccess: (value) => {
      access.value = value
    },
    clear: () => {
      access.value = null
      refresh.value = null
    },
  }
}
