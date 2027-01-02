import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { createPinia, setActivePinia } from 'pinia'
import { describe, expect, it, vi } from 'vitest'
import type { ApiClient } from '~/core/api/api-client'
import { ApiEndpoints } from '~/core/api/endpoints'
import { useCompanyStore } from '~/features/company/stores/company.store'
import { apiErrorBody, fetchError } from '../../core/fetch-error'
import { fakeApi } from '../auth/fakes'
import type { Call } from '../auth/fakes'
import { companyProfileJson } from './fixtures'

const { setup } = vi.hoisted(() => ({ setup: { api: null as ApiClient | null } }))

mockNuxtImport('useNuxtApp', (original) => () => {
  const app = original()
  return new Proxy(app, { get: (target, key) => (key === '$api' ? setup.api : Reflect.get(target, key)) })
})

const prepare = (respond: (call: Call) => unknown) => {
  const { api, calls } = fakeApi(respond)
  setup.api = api
  setActivePinia(createPinia())
  return { store: useCompanyStore(), calls }
}

const file = (name: string, size = 10) => new File([new Uint8Array(size)], name)

describe('company store', () => {
  it('starts on the type step when there is no profile yet', async () => {
    const { store } = prepare(() => {
      throw fetchError(404, apiErrorBody('not_found'))
    })
    await store.load()

    expect(store.loaded).toBe(true)
    expect(store.profile).toBeNull()
    expect(store.step).toBe('type')
  })

  it('resumes on the first incomplete step', async () => {
    const { store } = prepare((call) => {
      if (call.path === ApiEndpoints.companyDocuments) {
        return [{ id: 1, type: 'identityFront' }]
      }
      if (call.path === ApiEndpoints.companyFinancialAccounts) {
        return { results: [] }
      }
      return companyProfileJson()
    })
    await store.load()

    expect(store.hasIdentity).toBe(true)
    expect(store.step).toBe('presence')
  })

  it('resumes on the personal step when only the old card number is saved', async () => {
    const { store } = prepare((call) => {
      if (call.path === ApiEndpoints.companyDocuments) {
        return [{ id: 1, type: 'identityFront' }]
      }
      if (call.path === ApiEndpoints.companyFinancialAccounts) {
        return { results: [] }
      }
      return companyProfileJson({ idNumber: '123456789', nationalId: '' })
    })
    await store.load()

    expect(store.step).toBe('personal')
  })

  it('resumes on the contact step until both WhatsApp answers are given', async () => {
    const resume = async (extra: Record<string, unknown>) => {
      const { store } = prepare((call) => {
        if (call.path === ApiEndpoints.companyDocuments) {
          return [{ id: 1, type: 'identityFront' }]
        }
        if (call.path === ApiEndpoints.companyFinancialAccounts) {
          return { results: [] }
        }
        return companyProfileJson({ profileImageUrl: 'https://cdn.x10.dz/p.png', officialEmail: 'c@x10.dz', ...extra })
      })
      await store.load()
      return store.step
    }

    expect(await resume({ accountPhoneWhatsapp: true })).toBe('contact')
    expect(await resume({ accountPhoneWhatsapp: true, phoneWhatsapp: false })).toBe('finish')
  })

  it('creates the profile when the type is chosen', async () => {
    const { store, calls } = prepare(() => companyProfileJson({ businessType: 'individualActivity' }))
    await store.saveType('individualActivity')

    expect(calls[0]).toMatchObject({ method: 'POST', path: ApiEndpoints.companyProfile, body: { businessType: 'individualActivity' } })
    expect(store.step).toBe('personal')
  })

  it('skips saving a section that did not change', async () => {
    const { store, calls } = prepare(() => companyProfileJson())
    await store.saveType('registeredBusiness')
    store.goTo('contact')
    await store.saveSection({ ...store.profile!.contact })

    expect(calls).toHaveLength(1)
    expect(store.step).toBe('finish')
  })

  it('replaces the identity card when a passport is uploaded', async () => {
    let next = 10
    const { store } = prepare((call) => {
      if (call.path === ApiEndpoints.companyDocuments) {
        const body = call.body as FormData
        return { id: next++, type: body.get('type') }
      }
      return companyProfileJson()
    })
    await store.uploadDocument('identityFront', file('front.jpg'))
    await store.uploadDocument('identityBack', file('back.jpg'))
    await store.uploadDocument('passport', file('passport.pdf'))

    expect(store.documents.map((document) => document.type)).toEqual(['passport'])
  })

  it('refuses files that are too large before calling the server', async () => {
    const { store, calls } = prepare(() => companyProfileJson())
    await store.uploadPhoto(file('big.png', 6 * 1024 * 1024))

    expect(calls).toHaveLength(0)
    expect(store.failure?.kind).toBe('validation')
  })

  it('saves the consents before submitting', async () => {
    const { store, calls } = prepare((call) =>
      companyProfileJson(call.path === ApiEndpoints.companySubmit ? { verificationStatus: 'submitted' } : {}),
    )
    await store.saveType('registeredBusiness')
    await store.submit({ kind: 'consents', acceptedTerms: true, acceptedPrivacy: true })

    expect(calls.map((call) => `${call.method} ${call.path}`)).toEqual([
      `POST ${ApiEndpoints.companyProfile}`,
      `PATCH ${ApiEndpoints.companyProfile}`,
      `POST ${ApiEndpoints.companySubmit}`,
    ])
    expect(store.profile?.status).toBe('submitted')
  })
})

describe('company store reset', () => {
  it('forgets the previous profile', async () => {
    const { store } = prepare(() => companyProfileJson())
    await store.saveType('registeredBusiness')
    store.reset()

    expect(store.profile).toBeNull()
    expect(store.loaded).toBe(false)
    expect(store.step).toBe('type')
  })
})
