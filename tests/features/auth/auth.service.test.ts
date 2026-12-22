import { describe, expect, it } from 'vitest'
import { ApiEndpoints } from '~/core/api/endpoints'
import { createAuthService } from '~/features/auth/services/auth.service'
import { createRegisterUseCase } from '~/features/auth/usecases/register.usecase'
import { createSelectRoleUseCase } from '~/features/auth/usecases/select-role.usecase'
import { authResponse, fakeApi, memoryTokens } from './fakes'

describe('auth service', () => {
  it('saves the tokens after login and maps the session', async () => {
    const tokens = memoryTokens()
    const { api, calls } = fakeApi(() => authResponse('brand'))
    const result = await createAuthService(api, tokens).login('a@b.dz', 'secret12')

    expect(result).toEqual({ ok: true, value: { role: 'brand', roleState: 'active', status: 'pending' } })
    expect(tokens.access()).toBe('a1')
    expect(calls[0]).toEqual({ method: 'POST', path: ApiEndpoints.login, body: { email: 'a@b.dz', password: 'secret12' } })
  })

  it('parses the current user with safe defaults', async () => {
    const { api } = fakeApi(() => ({ id: 3, fullName: null, role: 'admin', status: 'active' }))
    const result = await createAuthService(api, memoryTokens()).getCurrentUser()

    expect(result.ok && result.value).toMatchObject({ id: 3, fullName: '', email: '', role: 'unknown', status: 'active' })
  })

  it('clears the tokens after a password reset', async () => {
    const tokens = memoryTokens('a', 'r')
    const { api } = fakeApi(() => null)
    await createAuthService(api, tokens).confirmPasswordReset('0551234567', '123456', 'newpass12')

    expect(tokens.hasSession()).toBe(false)
  })

  it('ends the session on the server when logging out', () => {
    const tokens = memoryTokens('a', 'r')
    const { api, calls } = fakeApi(() => null)
    createAuthService(api, tokens).logout()

    expect(tokens.hasSession()).toBe(false)
    expect(calls).toEqual([{ method: 'POST', path: ApiEndpoints.logout, body: { refresh: 'r' } }])
  })

  it('logs out locally even when the server cannot be reached', async () => {
    const tokens = memoryTokens('a', 'r')
    const { api } = fakeApi(() => {
      throw new Error('offline')
    })
    createAuthService(api, tokens).logout()
    await Promise.resolve()

    expect(tokens.hasSession()).toBe(false)
  })

  it('skips the server call when there is no session', () => {
    const { api, calls } = fakeApi(() => null)
    createAuthService(api, memoryTokens()).logout()

    expect(calls).toEqual([])
  })

  it('fails when the response shape is wrong', async () => {
    const { api } = fakeApi(() => ({ nothing: true }))
    const result = await createAuthService(api, memoryTokens()).register({
      fullName: 'a',
      email: 'b',
      phone: 'c',
      password: 'd',
    })

    expect(result.ok ? null : result.failure.kind).toBe('server')
  })
})

describe('auth use cases', () => {
  it('trims and normalizes the registration input', async () => {
    const { api, calls } = fakeApi(() => ({ registrationToken: 't1' }))
    const register = createRegisterUseCase(createAuthService(api, memoryTokens()))

    await expect(
      register({ fullName: '  Amal ', email: ' a@b.dz ', phone: '055 12-34 (567)', password: ' p ' }),
    ).resolves.toEqual({ ok: true, value: 't1' })
    expect(calls[0]?.body).toEqual({ fullName: 'Amal', email: 'a@b.dz', phone: '0551234567', password: ' p ' })
  })

  it('refuses roles that cannot be chosen at registration', async () => {
    const { api, calls } = fakeApi(() => authResponse())
    const selectRole = createSelectRoleUseCase(createAuthService(api, memoryTokens()))
    const result = await selectRole({ registrationToken: 't', role: 'management' })

    expect(result.ok ? null : result.failure.kind).toBe('validation')
    expect(calls).toHaveLength(0)
  })
})
