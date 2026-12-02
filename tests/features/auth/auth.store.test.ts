import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import type { ApiClient } from '~/core/api/api-client'
import { ApiEndpoints } from '~/core/api/endpoints'
import { createSessionEvents } from '~/core/session/session-events'
import { useAuthStore } from '~/features/auth/stores/auth.store'
import { apiErrorBody, fetchError } from '../../core/fetch-error'
import { authResponse, fakeApi, memoryTokens } from './fakes'
import type { Call } from './fakes'

const { setup } = vi.hoisted(() => {
  const state: { api: ApiClient | null; tokens: unknown; session: unknown } = { api: null, tokens: null, session: null }
  return { setup: state }
})

mockNuxtImport('useNuxtApp', (original) => () => {
  const app = original()
  return new Proxy(app, {
    get: (target, key) => {
      if (key === '$api') {
        return setup.api
      }
      if (key === '$tokens') {
        return setup.tokens
      }
      if (key === '$session') {
        return setup.session
      }
      return Reflect.get(target, key)
    },
  })
})

const prepare = (respond: (call: Call) => unknown, tokens = memoryTokens()) => {
  const { api, calls } = fakeApi(respond)
  const session = createSessionEvents()
  Object.assign(setup, { api, tokens, session })
  setActivePinia(createPinia())
  return { store: useAuthStore(), calls, tokens, session }
}

describe('auth store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('logs in an influencer', async () => {
    const { store } = prepare(() => authResponse())
    await store.login({ email: ' a@b.dz ', password: 'secret12' })

    expect(store.didSucceed('login')).toBe(true)
    expect(store.role).toBe('contentCreator')
  })

  it('refuses accounts that cannot use the app', async () => {
    const { store, tokens } = prepare(() => authResponse('management'))
    await store.login({ email: 'a@b.dz', password: 'secret12' })

    expect(store.failure?.kind).toBe('permission')
    expect(tokens.hasSession()).toBe(false)
  })

  it('keeps the registration token and starts the resend cooldown', async () => {
    const { store } = prepare(() => ({ registrationToken: 't1' }))
    await store.register({ fullName: 'Amal', email: 'a@b.dz', phone: '0551 23 45 67', password: 'secret12' })

    expect(store.registrationToken).toBe('t1')
    expect(store.registrationPhone).toBe('0551234567')
    expect(store.resendAfter).toBe(60)
    expect(store.otpRound).toBe(1)
  })

  it('uses the server wait time when resending is throttled', async () => {
    const { store } = prepare((call) => {
      if (call.path === ApiEndpoints.resendOtp) {
        throw fetchError(429, apiErrorBody('throttled', 'wait 42 seconds'))
      }
      return { registrationToken: 't1' }
    })
    await store.register({ fullName: 'Amal', email: 'a@b.dz', phone: '0551234567', password: 'secret12' })
    await store.resendOtp()

    expect(store.status).toBe('failure')
    expect(store.resendAfter).toBe(42)
    expect(store.otpRound).toBe(2)
  })

  it('signs out silently when the saved session is no longer valid', async () => {
    const { store, tokens } = prepare(() => {
      throw fetchError(401, apiErrorBody('not_authenticated'))
    }, memoryTokens('a', 'r'))
    await store.checkSession()

    expect(store.status).toBe('success')
    expect(store.role).toBeNull()
    expect(tokens.hasSession()).toBe(false)
  })

  it('reports a network error while checking the session', async () => {
    const { store } = prepare(() => {
      throw fetchError()
    }, memoryTokens('a', 'r'))
    await store.checkSession()

    expect(store.status).toBe('failure')
    expect(store.failure?.kind).toBe('network')
  })

  it('marks the session as ended for a signed-in user', async () => {
    const { store, session } = prepare(() => authResponse())
    await store.login({ email: 'a@b.dz', password: 'secret12' })
    session.end('suspended')

    expect(store.action).toBe('sessionEnded')
    expect(store.sessionEndReason).toBe('suspended')
    expect(store.role).toBeNull()
  })
})
