import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import type { ApiClient } from '~/core/api/api-client'
import { ApiEndpoints } from '~/core/api/endpoints'
import CompanyFinishStep from '~/features/company/components/steps/CompanyFinishStep.vue'
import CompanyPresenceStep from '~/features/company/components/steps/CompanyPresenceStep.vue'
import CompanyReviewStep from '~/features/company/components/steps/CompanyReviewStep.vue'
import { useCompanyStore } from '~/features/company/stores/company.store'
import { apiErrorBody, fetchError } from '../../core/fetch-error'
import { fakeApi } from '../auth/fakes'
import type { Call } from '../auth/fakes'
import { companyProfileJson } from './fixtures'

const { setup } = vi.hoisted(() => ({
  setup: { api: null as ApiClient | null, respond: (() => undefined) as (call: Call) => unknown, calls: [] as Call[] },
}))

mockNuxtImport('useNuxtApp', (original) => () => {
  const app = original()
  return new Proxy(app, { get: (target, key) => (key === '$api' ? setup.api : Reflect.get(target, key)) })
})

const fallback = (call: Call) => {
  if (call.path === ApiEndpoints.companyDocuments) {
    return [{ id: 1, type: 'identityFront' }]
  }
  if (call.path === ApiEndpoints.companyFinancialAccounts) {
    return { results: [{ id: 7, institutionName: 'bna', accountNumber: '00123' }] }
  }
  return companyProfileJson({
    profileImageUrl: 'https://cdn.x10.dz/p.png',
    marketingPages: [{ url: 'https://instagram.com/x10', platform: 'instagram', accountName: 'X10 Shop', followers: 1500 }],
  })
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
  const store = useCompanyStore()
  store.reset()
  await store.load()
  return { store, calls: setup.calls }
}

describe('company presence step', () => {
  it('adds a page from a link and rejects duplicates', async () => {
    await load()
    const wrapper = await mountSuspended(CompanyPresenceStep)
    expect(wrapper.text()).toContain('X10 Shop')

    const add = wrapper.findAll('button').find((button) => button.text() === wrapper.vm.$t('companyAddPage'))!
    await add.trigger('click')
    const input = wrapper.find('input[type="url"]')
    await input.setValue('tiktok.com/@x10')
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.text()).toContain('TikTok')

    await wrapper.findAll('button').find((button) => button.text() === wrapper.vm.$t('companyAddPage'))!.trigger('click')
    await wrapper.find('input[type="url"]').setValue('https://tiktok.com/@x10')
    await wrapper.find('input[type="url"]').trigger('keydown', { key: 'Enter' })
    expect(wrapper.text()).toContain(wrapper.vm.$t('regSocialDuplicate'))
  })
})

describe('company finish step', () => {
  it('lists accounts and blocks next without one', async () => {
    const { store } = await load((call) => (call.path === ApiEndpoints.companyFinancialAccounts ? { results: [] } : undefined))
    store.goTo('finish')
    const wrapper = await mountSuspended(CompanyFinishStep)
    const next = wrapper.findAll('button').find((button) => button.text() === wrapper.vm.$t('next'))!
    await next.trigger('click')

    expect(wrapper.text()).toContain(wrapper.vm.$t('finEmpty'))
    expect(store.step).toBe('finish')
  })
})

describe('company review step', () => {
  it('shows every section and asks for the consents', async () => {
    const { store, calls } = await load()
    store.goTo('review')
    const wrapper = await mountSuspended(CompanyReviewStep)

    expect(wrapper.findAll('.x10-review')).toHaveLength(6)
    expect(wrapper.text()).toContain('X10 Shop')
    const submit = wrapper.findAll('button').find((button) => button.text() === wrapper.vm.$t('submitForReview'))!
    await submit.trigger('click')

    expect(wrapper.text()).toContain(wrapper.vm.$t('acceptAllConsents'))
    expect(calls.some((call) => call.path === ApiEndpoints.companySubmit)).toBe(false)
  })

  it('lists what is missing and jumps to the step that fixes it', async () => {
    const { store } = await load((call) =>
      call.path === ApiEndpoints.companySubmit
        ? (() => {
            throw fetchError(400, apiErrorBody('validation_failed', '', { documents: { missing: ['commercialRegister'] } }))
          })()
        : undefined,
    )
    store.goTo('review')
    const wrapper = await mountSuspended(CompanyReviewStep)
    for (const box of wrapper.findAll('input[type="checkbox"]')) {
      await box.setValue(true)
    }
    await wrapper.findAll('button').find((button) => button.text() === wrapper.vm.$t('submitForReview'))!.trigger('click')
    await flushPromises()

    expect(wrapper.find('.x10-missing').exists()).toBe(true)
    await wrapper.findAll('button').find((button) => button.text() === wrapper.vm.$t('fix'))!.trigger('click')
    expect(store.step).toBe('business')
    expect(store.returnToReview).toBe(true)
  })
})
