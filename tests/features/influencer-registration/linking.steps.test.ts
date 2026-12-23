import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ApiClient } from '~/core/api/api-client'
import { ApiEndpoints } from '~/core/api/endpoints'
import AccountsStep from '~/features/influencer-registration/components/steps/AccountsStep.vue'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'
import { apiErrorBody, fetchError } from '../../core/fetch-error'
import { fakeApi } from '../auth/fakes'
import type { Call } from '../auth/fakes'

const { setup } = vi.hoisted(() => ({
  setup: { api: null as ApiClient | null, respond: (() => undefined) as (call: Call) => unknown, calls: [] as Call[] },
}))

mockNuxtImport('useNuxtApp', (original) => () => {
  const app = original()
  return new Proxy(app, { get: (target, key) => (key === '$api' ? setup.api : Reflect.get(target, key)) })
})

const REGISTRATION = 5
const linkedJson = {
  id: 9,
  platform: 'instagram',
  url: 'https://instagram.com/amel.dz',
  accountName: 'Amel DZ',
  followers: 15300,
  source: 'auto',
  linked: true,
  audience: { countries: [{ country: 'DZ', percent: 80 }], cities: [], gender: [], ages: [] },
}

const fallback = (call: Call) => {
  if (call.method === 'GET' && call.path === ApiEndpoints.registrations) {
    return [{ id: REGISTRATION, isCurrent: true, verificationStatus: 'draft' }]
  }
  if (call.method === 'GET' && call.path === ApiEndpoints.socialConnect(REGISTRATION)) {
    return { enabled: true, platforms: ['instagram', 'tiktok', 'youtube'] }
  }
  if (call.method === 'POST' && call.path === ApiEndpoints.socialConnect(REGISTRATION)) {
    return { userId: 'user-1', token: 'tok', environment: 'staging', workPlatformId: 'wp-ig' }
  }
  if (call.method === 'POST' && call.path === ApiEndpoints.socialLink(REGISTRATION)) {
    return linkedJson
  }
  return []
}

const load = async (respond: (call: Call) => unknown = () => undefined) => {
  if (setup.api === null) {
    setup.api = fakeApi((call) => {
      setup.calls.push(call)
      return setup.respond(call) ?? fallback(call)
    }).api
  }
  setup.respond = respond
  setup.calls = []
  const store = useRegistrationStore()
  store.reset()
  await store.load()
  return { store, calls: setup.calls }
}

const fakeConnectWindow = () => {
  window.PhylloConnect = {
    initialize: () => {
      const handlers: Record<string, (...args: string[]) => void> = {}
      return {
        on: (name: string, handler: (...args: string[]) => void) => {
          handlers[name] = handler
        },
        open: () => {
          handlers.accountConnected!('acc-1', 'wp-ig', 'user-1')
          handlers.exit!('DONE_CLICKED', 'user-1')
        },
      }
    },
  }
}

afterEach(() => {
  delete window.PhylloConnect
})

describe('accounts step linking', () => {
  it('links an Instagram account from its button', async () => {
    const { calls } = await load()
    const wrapper = await mountSuspended(AccountsStep)
    await flushPromises()
    const label = wrapper.vm.$t('regSocialLinkWith', { platform: 'Instagram' })
    const button = wrapper.findAll('button').find((item) => item.text() === label)!
    fakeConnectWindow()

    await button.trigger('click')
    await flushPromises()

    expect(calls.filter((call) => call.method === 'POST').map((call) => [call.path, call.body])).toEqual([
      [ApiEndpoints.socialConnect(REGISTRATION), { platform: 'instagram' }],
      [ApiEndpoints.socialLink(REGISTRATION), { accountId: 'acc-1' }],
    ])
    expect(wrapper.text()).toContain('Amel DZ')
    expect(wrapper.text()).toContain(wrapper.vm.$t('regSocialLinked'))
  })

  it('asks to use the button when an Instagram link is typed', async () => {
    await load((call) =>
      call.method === 'POST' && call.path === ApiEndpoints.socialAccounts(REGISTRATION)
        ? (() => {
            throw fetchError(400, apiErrorBody('link_required', '', { platform: 'instagram' }))
          })()
        : undefined,
    )
    const wrapper = await mountSuspended(AccountsStep)
    await flushPromises()

    await wrapper.find('input[type="url"]').setValue('https://instagram.com/amel.dz')
    const submit = wrapper.findAll('button').find((item) => item.text() === wrapper.vm.$t('regSocialSubmit'))!
    await submit.trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain(wrapper.vm.$t('regSocialLinkRequired'))
  })

  it('keeps typed links only when linking is off', async () => {
    await load((call) =>
      call.method === 'GET' && call.path === ApiEndpoints.socialConnect(REGISTRATION) ? { enabled: false, platforms: [] } : undefined,
    )
    const wrapper = await mountSuspended(AccountsStep)
    await flushPromises()

    expect(wrapper.text()).not.toContain(wrapper.vm.$t('regSocialLinkTitle'))
    expect(wrapper.find('input[type="url"]').exists()).toBe(true)
  })
})
