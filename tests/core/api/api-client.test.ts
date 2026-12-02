import { describe, expect, it, vi } from 'vitest'
import { createApiClient } from '~/core/api/api-client'
import type { RawFetcher, RawOptions } from '~/core/api/api-client'
import { ApiEndpoints } from '~/core/api/endpoints'
import type { TokenStorage } from '~/core/auth/token-storage'
import { NetworkException, ServerException } from '~/core/errors/exceptions'
import { createSessionEvents } from '~/core/session/session-events'
import type { SessionEndReason } from '~/core/session/session-events'
import { apiErrorBody, fetchError } from '../fetch-error'

const memoryTokens = (access: string | null, refresh: string | null): TokenStorage => {
  const state = { access, refresh }
  return {
    access: () => state.access,
    refresh: () => state.refresh,
    hasSession: () => state.refresh !== null,
    saveTokens: (tokens) => Object.assign(state, tokens),
    saveAccess: (value) => {
      state.access = value
    },
    clear: () => Object.assign(state, { access: null, refresh: null }),
  }
}

const setup = (raw: RawFetcher, tokens = memoryTokens('old', 'r1')) => {
  const session = createSessionEvents()
  const ended: SessionEndReason[] = []
  session.on((reason) => ended.push(reason))
  return { api: createApiClient({ raw, tokens, session }), tokens, ended }
}

const authOf = (options: RawOptions) => options.headers?.Authorization

describe('createApiClient', () => {
  it('sends the access token and returns the body', async () => {
    const raw = vi.fn<RawFetcher>(async () => ({ id: 1 }))
    const { api } = setup(raw)

    await expect(api.get('/accounts/me/', { query: { page: 2 } })).resolves.toEqual({ id: 1 })
    expect(raw).toHaveBeenCalledWith('/accounts/me/', {
      method: 'GET',
      query: { page: 2 },
      headers: { Authorization: 'Bearer old' },
    })
  })

  it('does not send a token for public requests', async () => {
    const raw = vi.fn<RawFetcher>(async () => ({}))
    const { api } = setup(raw)

    await api.post(ApiEndpoints.login, { body: { email: 'a' }, auth: false })
    expect(authOf(raw.mock.calls[0]![1])).toBeUndefined()
  })

  it('refreshes once and retries when the token is not valid', async () => {
    const raw = vi.fn<RawFetcher>(async (path, options) => {
      if (path === ApiEndpoints.refresh) {
        return { access: 'new' }
      }
      if (authOf(options) === 'Bearer old') {
        throw fetchError(401, apiErrorBody('token_not_valid'))
      }
      return { ok: path }
    })
    const { api, tokens } = setup(raw)

    const results = await Promise.all([api.get('/a/'), api.get('/b/')])

    expect(results).toEqual([{ ok: '/a/' }, { ok: '/b/' }])
    expect(raw.mock.calls.filter(([path]) => path === ApiEndpoints.refresh)).toHaveLength(1)
    expect(tokens.access()).toBe('new')
  })

  it('ends the session as expired when the refresh token is rejected', async () => {
    const raw = vi.fn<RawFetcher>(async (path) => {
      throw path === ApiEndpoints.refresh
        ? fetchError(401, apiErrorBody('token_not_valid'))
        : fetchError(401, apiErrorBody('token_not_valid'))
    })
    const { api, tokens, ended } = setup(raw)

    await expect(api.get('/a/')).rejects.toBeInstanceOf(ServerException)
    expect(ended).toEqual(['expired'])
    expect(tokens.refresh()).toBeNull()
  })

  it('keeps the session when the refresh fails because of the network', async () => {
    const raw = vi.fn<RawFetcher>(async (path) => {
      throw path === ApiEndpoints.refresh ? fetchError() : fetchError(401, apiErrorBody('token_not_valid'))
    })
    const { api, tokens, ended } = setup(raw)

    await expect(api.get('/a/')).rejects.toBeInstanceOf(ServerException)
    expect(ended).toEqual([])
    expect(tokens.refresh()).toBe('r1')
  })

  it('ends the session as suspended on authentication_failed', async () => {
    const raw = vi.fn<RawFetcher>(async () => {
      throw fetchError(401, apiErrorBody('authentication_failed'))
    })
    const { api, ended } = setup(raw)

    await expect(api.get('/a/')).rejects.toBeInstanceOf(ServerException)
    expect(ended).toEqual(['suspended'])
  })

  it('turns a request without response into a network exception', async () => {
    const { api } = setup(async () => {
      throw fetchError()
    })

    await expect(api.delete('/a/')).rejects.toBeInstanceOf(NetworkException)
  })
})
