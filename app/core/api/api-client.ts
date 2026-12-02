import { z } from 'zod'
import { ApiEndpoints } from '~/core/api/endpoints'
import type { TokenStorage } from '~/core/auth/token-storage'
import { toAppException } from '~/core/errors/error-mapper'
import { ServerException } from '~/core/errors/exceptions'
import type { SessionEvents } from '~/core/session/session-events'

export type ApiQuery = Readonly<Record<string, string | number | boolean | null | undefined>>

export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'

export type RawOptions = {
  readonly method: HttpMethod
  readonly query?: ApiQuery
  readonly body?: unknown
  readonly headers?: Readonly<Record<string, string>>
  readonly responseType?: 'json' | 'blob'
}

export type RawFetcher = (path: string, options: RawOptions) => Promise<unknown>

export type ApiClient = {
  readonly get: (path: string, options?: { query?: ApiQuery; auth?: boolean }) => Promise<unknown>
  readonly post: (path: string, options?: { body?: unknown; auth?: boolean }) => Promise<unknown>
  readonly patch: (path: string, options?: { body?: unknown }) => Promise<unknown>
  readonly put: (path: string, options?: { body?: unknown }) => Promise<unknown>
  readonly delete: (path: string) => Promise<unknown>
  readonly download: (url: string) => Promise<Blob>
}

type Dependencies = {
  readonly raw: RawFetcher
  readonly tokens: TokenStorage
  readonly session: SessionEvents
}

type RequestOptions = Omit<RawOptions, 'headers'> & { readonly auth: boolean }

const refreshResponse = z.object({ access: z.string() })

const bearer = (token: string | null): Readonly<Record<string, string>> =>
  token ? { Authorization: `Bearer ${token}` } : {}

export const createApiClient = ({ raw, tokens, session }: Dependencies): ApiClient => {
  let refreshing: Promise<string | null> | null = null

  const endSession = (reason: 'expired' | 'suspended') => {
    tokens.clear()
    session.end(reason)
  }

  const requestNewAccess = async (): Promise<string | null> => {
    const refresh = tokens.refresh()
    if (!refresh) {
      return null
    }
    try {
      const data = await raw(ApiEndpoints.refresh, { method: 'POST', body: { refresh } })
      const { access } = refreshResponse.parse(data)
      tokens.saveAccess(access)
      return access
    }
    catch (error) {
      if (!(toAppException(error) instanceof ServerException)) {
        throw error
      }
      return null
    }
  }

  const refreshAccess = (sent: string | null): Promise<string | null> => {
    const current = tokens.access()
    if (current && current !== sent) {
      return Promise.resolve(current)
    }
    refreshing ??= requestNewAccess().finally(() => {
      refreshing = null
    })
    return refreshing
  }

  const request = async ({ auth, ...options }: RequestOptions, path: string): Promise<unknown> => {
    const sent = auth ? tokens.access() : null
    const send = (token: string | null) => raw(path, { ...options, headers: bearer(token) })

    try {
      return await send(sent)
    }
    catch (error) {
      const exception = toAppException(error)
      if (!auth || !(exception instanceof ServerException)) {
        throw exception
      }
      if (exception.error.code === 'authentication_failed') {
        endSession('suspended')
        throw exception
      }
      if (exception.error.code !== 'token_not_valid') {
        throw exception
      }

      let fresh: string | null
      try {
        fresh = await refreshAccess(sent)
      }
      catch {
        throw exception
      }
      if (!fresh) {
        endSession('expired')
        throw exception
      }

      try {
        return await send(fresh)
      }
      catch (retryError) {
        throw toAppException(retryError)
      }
    }
  }

  return {
    get: (path, { query, auth = true } = {}) => request({ method: 'GET', query, auth }, path),
    post: (path, { body, auth = true } = {}) => request({ method: 'POST', body, auth }, path),
    patch: (path, { body } = {}) => request({ method: 'PATCH', body, auth: true }, path),
    put: (path, { body } = {}) => request({ method: 'PUT', body, auth: true }, path),
    delete: (path) => request({ method: 'DELETE', auth: true }, path),
    download: async (url) => {
      const data = await request({ method: 'GET', responseType: 'blob', auth: true }, url)
      return data instanceof Blob ? data : new Blob([])
    },
  }
}
