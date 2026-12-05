import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { createPinia, setActivePinia } from 'pinia'
import { describe, expect, it, vi } from 'vitest'
import type { ApiClient } from '~/core/api/api-client'
import { ApiEndpoints } from '~/core/api/endpoints'
import { useFreelancerStore } from '~/features/freelancer-registration/stores/freelancer.store'
import { fakeApi } from '../auth/fakes'
import type { Call } from '../auth/fakes'

const { setup } = vi.hoisted(() => ({ setup: { api: null as ApiClient | null } }))

mockNuxtImport('useNuxtApp', (original) => () => {
  const app = original()
  return new Proxy(app, { get: (target, key) => (key === '$api' ? setup.api : Reflect.get(target, key)) })
})

const PHOTO_URL = 'https://api.test/freelancers/registrations/7/profile-image/'

const registrationJson = (overrides: Record<string, unknown> = {}) => ({
  id: 7,
  isCurrent: true,
  providerType: 'individual',
  profileImageUrl: null,
  verificationStatus: 'draft',
  ...overrides,
})

const prepare = (respond: (call: Call) => unknown) => {
  const { api, calls } = fakeApi(respond)
  setup.api = api
  setActivePinia(createPinia())
  return { store: useFreelancerStore(), calls }
}

const file = (name: string) => new File([new Uint8Array(10)], name)

describe('freelancer store', () => {
  it('uploads a photo picked while a document is still uploading', async () => {
    let finishDocument = () => {}
    const { store, calls } = prepare((call) => {
      if (call.path === ApiEndpoints.freelancerDocuments(7)) {
        return new Promise((resolve) => {
          finishDocument = () => resolve({ id: 3, type: 'legalDocument', fileName: 'rc.pdf' })
        })
      }
      if (call.path === ApiEndpoints.freelancerProfileImage(7)) {
        return registrationJson({ profileImageUrl: PHOTO_URL })
      }
      return registrationJson()
    })
    await store.saveSection({ kind: 'type', providerType: 'individual' })

    const documentUpload = store.uploadDocument('legalDocument', file('rc.pdf'))
    const photoUpload = store.uploadPhoto(file('me.jpg'))
    await Promise.resolve()

    expect(store.photoWaiting).toBe(true)
    expect(calls.some((call) => call.method === 'PUT')).toBe(false)

    finishDocument()
    await documentUpload
    await photoUpload

    expect(calls.at(-1)).toMatchObject({ method: 'PUT', path: ApiEndpoints.freelancerProfileImage(7) })
    expect(store.registration?.profileImageUrl).toBe(PHOTO_URL)
    expect(store.documentOf('legalDocument')).not.toBeNull()
    expect(store.photoWaiting).toBe(false)
  })
})
