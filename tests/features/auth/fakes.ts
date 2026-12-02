import type { ApiClient } from '~/core/api/api-client'
import type { TokenStorage } from '~/core/auth/token-storage'

export type Call = { method: string; path: string; body?: unknown }

export const fakeApi = (respond: (call: Call) => unknown) => {
  const calls: Call[] = []
  const handle = async (call: Call) => {
    calls.push(call)
    return respond(call)
  }
  const api: ApiClient = {
    get: (path) => handle({ method: 'GET', path }),
    post: (path, options) => handle({ method: 'POST', path, body: options?.body }),
    patch: (path, options) => handle({ method: 'PATCH', path, body: options?.body }),
    put: (path, options) => handle({ method: 'PUT', path, body: options?.body }),
    delete: (path) => handle({ method: 'DELETE', path }),
    download: async () => new Blob([]),
  }
  return { api, calls }
}

export const memoryTokens = (access: string | null = null, refresh: string | null = null): TokenStorage => {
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

export const authResponse = (role = 'contentCreator') => ({
  access: 'a1',
  refresh: 'r1',
  role,
  roleState: 'active',
  accountStatus: 'pending',
})
