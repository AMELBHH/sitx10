import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import type { ApiClient } from '~/core/api/api-client'
import { ApiEndpoints } from '~/core/api/endpoints'
import FreelancerContactStep from '~/features/freelancer-registration/components/steps/FreelancerContactStep.vue'
import { useFreelancerStore } from '~/features/freelancer-registration/stores/freelancer.store'
import { fakeApi } from '../auth/fakes'
import type { Call } from '../auth/fakes'

const { setup } = vi.hoisted(() => ({
  setup: { api: null as ApiClient | null, respond: (() => undefined) as (call: Call) => unknown, calls: [] as Call[] },
}))

mockNuxtImport('useNuxtApp', (original) => () => {
  const app = original()
  return new Proxy(app, { get: (target, key) => (key === '$api' ? setup.api : Reflect.get(target, key)) })
})

const registrationJson = (overrides: Record<string, unknown> = {}) => ({
  id: 7,
  isCurrent: true,
  providerType: 'individual',
  phone: '0550000000',
  email: 'old@x10.dz',
  profileImageUrl: null,
  verificationStatus: 'draft',
  ...overrides,
})

const answer = (call: Call) => {
  if (call.method === 'GET' && call.path === ApiEndpoints.freelancerRegistrations) {
    return [registrationJson()]
  }
  if (call.method === 'GET' && call.path === ApiEndpoints.me) {
    return { id: 9, email: 'me@x10.dz', phone: '0661234567' }
  }
  if (call.method === 'PATCH') {
    return registrationJson()
  }
  return call.method === 'GET' ? [] : {}
}

const load = async () => {
  if (setup.api === null) {
    setup.api = fakeApi((call) => {
      setup.calls.push(call)
      return setup.respond(call)
    }).api
  }
  setup.respond = answer
  setup.calls = []
  const store = useFreelancerStore()
  store.reset()
  await store.load()
  store.goTo('contact')
  return { store, calls: setup.calls }
}

const button = (wrapper: Awaited<ReturnType<typeof mountSuspended>>, label: string) =>
  wrapper.findAll('button').find((item) => item.text() === label)!

describe('freelancer contact step', () => {
  it('shows the account phone and email and goes straight to the extra details', async () => {
    await load()
    const wrapper = await mountSuspended(FreelancerContactStep)
    const t = wrapper.vm.$t
    const locked = wrapper.findAll('input').filter((input) => (input.element as HTMLInputElement).readOnly)
    const titles = wrapper.findAll('.text-title-small').map((title) => title.text())

    expect(locked.map((input) => (input.element as HTMLInputElement).value)).toEqual(['0661234567', 'me@x10.dz'])
    expect(titles.slice(0, 2)).toEqual([t('regRegistrantContactTitle'), t('regOptionalContactTitle')])
  })

  it('saves the account phone with its WhatsApp answer', async () => {
    const { calls } = await load()
    const wrapper = await mountSuspended(FreelancerContactStep)
    const t = wrapper.vm.$t
    await button(wrapper, t('saveAndContinue')).trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain(t('whatsappChoiceRequired'))

    await button(wrapper, t('yes')).trigger('click')
    await button(wrapper, t('saveAndContinue')).trigger('click')
    await flushPromises()

    expect(calls.at(-1)).toMatchObject({
      method: 'PATCH',
      body: { phone: '0661234567', phoneWhatsapp: true, email: 'me@x10.dz' },
    })
  })
})
