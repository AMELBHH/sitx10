import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { createPinia, setActivePinia } from 'pinia'
import { describe, expect, it, vi } from 'vitest'
import type { ApiClient } from '~/core/api/api-client'
import { ApiEndpoints } from '~/core/api/endpoints'
import { newFinancialAccount } from '~/core/registration/registration.catalog'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'
import { apiErrorBody, fetchError } from '../../core/fetch-error'
import { fakeApi } from '../auth/fakes'
import type { Call } from '../auth/fakes'
import { registrationJson } from './fixtures'

const { setup } = vi.hoisted(() => ({ setup: { api: null as ApiClient | null } }))

mockNuxtImport('useNuxtApp', (original) => () => {
  const app = original()
  return new Proxy(app, { get: (target, key) => (key === '$api' ? setup.api : Reflect.get(target, key)) })
})

const prepare = (respond: (call: Call) => unknown) => {
  const { api, calls } = fakeApi(respond)
  setup.api = api
  setActivePinia(createPinia())
  return { store: useRegistrationStore(), calls }
}

const file = (name: string, size = 10) => new File([new Uint8Array(size)], name)

const filled = (call: Call) => {
  if (call.path === ApiEndpoints.registrations) {
    return { results: [registrationJson({ isCurrent: false, id: 1 }), registrationJson()] }
  }
  if (call.path === ApiEndpoints.documents(5)) {
    return [{ id: 1, type: 'identityFront' }]
  }
  if (call.path === ApiEndpoints.socialAccounts(5)) {
    return [{ id: 3, platform: 'instagram', followers: 10 }]
  }
  if (call.path === ApiEndpoints.me) {
    return { id: 9, email: 'amal@x10.dz', phone: '0551234567' }
  }
  return []
}

describe('registration store', () => {
  it('starts on the personal step without a registration', async () => {
    const { store, calls } = prepare((call) => (call.path === ApiEndpoints.me ? { id: 9 } : []))
    await store.load()

    expect(store.loaded).toBe(true)
    expect(store.registration).toBeNull()
    expect(store.step).toBe('personal')
    expect(store.account?.id).toBe(9)
    expect(calls.map((call) => call.path)).toEqual([ApiEndpoints.registrations, ApiEndpoints.me])
    store.goTo('review')
    expect(store.step).toBe('personal')
  })

  it('resumes on the first incomplete step', async () => {
    const { store } = prepare(filled)
    await store.load()

    expect(store.registration?.id).toBe(5)
    expect(store.hasIdentity).toBe(true)
    expect(store.step).toBe('financial')
  })

  it('loads the meeting when one is scheduled', async () => {
    const { store, calls } = prepare((call) => {
      if (call.path === ApiEndpoints.registrations) {
        return [registrationJson({ verificationStatus: 'meetingScheduled' })]
      }
      if (call.path === ApiEndpoints.meetings) {
        return [
          { id: 1, contextId: 5, status: 'scheduled', scheduledAt: '2026-12-01T10:00:00Z' },
          { id: 2, contextId: 5, status: 'scheduled', scheduledAt: '2026-12-03T10:00:00Z' },
          { id: 3, contextId: 6, status: 'scheduled', scheduledAt: '2026-12-09T10:00:00Z' },
        ]
      }
      return []
    })
    await store.load()

    expect(store.meeting?.id).toBe(2)
    expect(calls.some((call) => call.path === ApiEndpoints.documents(5))).toBe(false)
  })

  it('creates the registration from the personal section and moves on', async () => {
    const { store, calls } = prepare((call) => (call.method === 'POST' ? registrationJson() : []))
    await store.load()
    await store.saveSection({
      kind: 'personal',
      firstName: 'Amal',
      lastName: 'Test',
      nationalId: '123456789012345678',
      birthDate: new Date(1995, 2, 12),
      birthPlace: 'Alger',
      entityType: 'natural',
    })

    expect(calls.at(-1)).toMatchObject({ method: 'POST', path: ApiEndpoints.registrations, body: { birthDate: '1995-03-12' } })
    expect(store.step).toBe('profile')
  })

  it('skips the request when the section did not change', async () => {
    const { store, calls } = prepare(filled)
    await store.load()
    store.goTo('contact')
    const before = calls.length
    await store.saveSection(store.registration!.contact)

    expect(calls.length).toBe(before)
    expect(store.step).toBe('accounts')
    expect(store.didSucceed('saveSection')).toBe(true)
  })

  it('creates a draft before the first document', async () => {
    const { store, calls } = prepare((call) => {
      if (call.method === 'POST' && call.path === ApiEndpoints.registrations) {
        return registrationJson()
      }
      if (call.method === 'POST') {
        return { id: 4, type: 'identityFront' }
      }
      return []
    })
    await store.load()
    await store.uploadDocument('identityFront', file('id.jpg'))

    expect(calls.at(-2)).toMatchObject({ method: 'POST', path: ApiEndpoints.registrations, body: {} })
    expect(calls.at(-1)?.path).toBe(ApiEndpoints.documents(5))
    expect(store.hasIdCard).toBe(true)
    expect(store.target).toBe('identityFront')
  })

  it('validates financial accounts before sending', async () => {
    const { store, calls } = prepare(filled)
    await store.load()
    const before = calls.length
    await store.addFinancialAccount({ ...newFinancialAccount('12', 'bna') })
    expect(store.failure).toMatchObject({ details: { accountNumber: 'invalid' } })
    await store.addFinancialAccount({ ...newFinancialAccount('0012-3456', 'bna'), accountKey: '7' })
    expect(store.failure).toMatchObject({ details: { accountKey: 'invalid' } })
    expect(calls.length).toBe(before)
  })

  it('saves consents before submitting and reports failures', async () => {
    const { store, calls } = prepare((call) => {
      if (call.path === ApiEndpoints.submitRegistration(5)) {
        throw fetchError(400, apiErrorBody('validation_failed', '', { documents: { missing: ['passport'] } }))
      }
      if (call.method === 'PATCH') {
        return registrationJson({ acceptedTerms: true, acceptedPrivacy: true })
      }
      return filled(call)
    })
    await store.load()
    await store.submit({ kind: 'consents', acceptedTerms: true, acceptedPrivacy: true })

    expect(calls.at(-2)).toMatchObject({ method: 'PATCH', body: { acceptedTerms: true, acceptedPrivacy: true } })
    expect(store.didFail('submit')).toBe(true)
    expect(store.failure?.kind).toBe('validation')
  })

  it('updates social accounts in place', async () => {
    const { store } = prepare((call) =>
      call.method === 'POST' && call.path === ApiEndpoints.refreshSocialAccount(3)
        ? { id: 3, platform: 'instagram', followers: 900, source: 'auto' }
        : filled(call),
    )
    await store.load()
    await store.refreshSocialAccount(3)

    expect(store.socialAccounts[0]).toMatchObject({ followers: 900, source: 'auto' })
  })

  it('loads the accounts and documents of a submitted registration for the profile pages', async () => {
    const { store, calls } = prepare((call) => {
      if (call.path === ApiEndpoints.registrations) {
        return [registrationJson({ verificationStatus: 'verified' })]
      }
      if (call.path === ApiEndpoints.financialAccounts(5)) {
        return [{ id: 4, kind: 'ccp', institutionName: 'algeriePoste', accountNumber: '0012345678', accountKey: '42' }]
      }
      return filled(call)
    })
    await store.load()

    const step = store.step
    expect(store.socialAccounts).toEqual([])
    expect(calls.some((call) => call.path === ApiEndpoints.socialAccounts(5))).toBe(false)

    await store.loadDetails()

    expect(store.socialAccounts.map((account) => account.id)).toEqual([3])
    expect(store.financialAccounts.map((account) => account.accountKey)).toEqual(['42'])
    expect(store.documents.map((document) => document.type)).toEqual(['identityFront'])
    expect(store.step).toBe(step)
  })
})
