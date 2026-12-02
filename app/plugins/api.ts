import { createApiClient } from '~/core/api/api-client'
import type { RawFetcher } from '~/core/api/api-client'
import { unwrapEnvelope } from '~/core/api/envelope'
import { createCookieTokenStorage } from '~/core/auth/token-storage'
import { APP_CONSTANTS } from '~/core/constants/app-constants'
import { createSessionEvents } from '~/core/session/session-events'
import { FALLBACK_LOCALE, useAppPreferences } from '~/core/storage/app-preferences'

export default defineNuxtPlugin({
  name: 'api',
  setup() {
    const config = useRuntimeConfig()
    const preferences = useAppPreferences()
    const tokens = createCookieTokenStorage()
    if (preferences.isFirstLaunch()) {
      tokens.clear()
      preferences.markLaunched()
    }
    const session = createSessionEvents()

    const instance = $fetch.create({
      baseURL: config.public.apiBase,
      timeout: APP_CONSTANTS.requestTimeoutMs,
      retry: 0,
      headers: { Accept: 'application/json' },
      onRequest({ options }) {
        options.headers.set('Accept-Language', preferences.languageCode() ?? FALLBACK_LOCALE)
      },
      onResponse({ response }) {
        response._data = unwrapEnvelope(response._data)
      },
    })

    const raw: RawFetcher = (path, { method, query, body, headers, responseType }) =>
      instance(path, {
        method,
        query,
        body: body as BodyInit | Record<string, unknown> | null | undefined,
        headers,
        responseType,
      })

    return {
      provide: {
        api: createApiClient({ raw, tokens, session }),
        tokens,
        session,
      },
    }
  },
})
