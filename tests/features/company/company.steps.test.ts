import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import type { ApiClient } from '~/core/api/api-client'
import { ApiEndpoints } from '~/core/api/endpoints'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import { useDocumentPicker } from '~/core/files/use-document-picker'
import AppItemCard from '~/components/form/AppItemCard.vue'
import CompanyFinishStep from '~/features/company/components/steps/CompanyFinishStep.vue'
import CompanyContactStep from '~/features/company/components/steps/CompanyContactStep.vue'
import CompanyPersonalStep from '~/features/company/components/steps/CompanyPersonalStep.vue'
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

const button = (wrapper: Awaited<ReturnType<typeof mountSuspended>>, label: string) =>
  wrapper.findAll('button').find((item) => item.text() === label)!

describe('company personal step', () => {
  it('fills the national ID from the card, not the card number', async () => {
    const { store } = await load((call) =>
      call.method === 'POST' && call.path === ApiEndpoints.companyDocuments
        ? {
            id: 3,
            type: 'identityFront',
            extracted: { firstName: 'أمال', lastName: 'بن علي', idNumber: '123456789', nationalId: '1000 2000 3000 4000 50' },
          }
        : undefined,
    )
    store.goTo('personal')
    const wrapper = await mountSuspended(CompanyPersonalStep)
    await store.uploadDocument('identityFront', new File([new Uint8Array(4)], 'id.jpg'))
    await flushPromises()
    const values = wrapper.findAll('input').map((input) => (input.element as HTMLInputElement).value)

    expect(values).toContain('100020003000400050')
    expect(values).not.toContain('123456789')
    expect(wrapper.text()).toContain(wrapper.vm.$t('regNationalId'))
  })
})

const inputs = (wrapper: Awaited<ReturnType<typeof mountSuspended>>, readOnly: boolean) =>
  wrapper.findAll('input').filter((input) => (input.element as HTMLInputElement).readOnly === readOnly)

const choices = (wrapper: Awaited<ReturnType<typeof mountSuspended>>, label: string) =>
  wrapper.findAll('button').filter((item) => item.text() === label)

describe('company identity document tries', () => {
  it('keeps the last document after three unreadable tries without asking', async () => {
    const sent: FormData[] = []
    const { store } = await load((call) => {
      if (call.path === ApiEndpoints.companyDocuments && call.method === 'GET') {
        return []
      }
      if (call.path === ApiEndpoints.companyDocuments && call.method === 'POST') {
        const body = call.body as FormData
        sent.push(body)
        if (body.get('acceptUnreadable') !== 'true') {
          throw fetchError(400, apiErrorBody('document_unrecognized', 'unreadable'))
        }
        return { id: 9, type: 'identityFront', checkStatus: 'needsManualReview' }
      }
      return undefined
    })
    store.goTo('personal')
    const wrapper = await mountSuspended(CompanyPersonalStep)
    const picker = useDocumentPicker()
    const uploaded = (count: number) =>
      vi.waitFor(
        () => {
          if (sent.length < count || store.isLoading) {
            throw new Error('still uploading')
          }
        },
        { timeout: 20_000 },
      )
    for (const [index, name] of ['one.jpg', 'two.jpg', 'three.jpg'].entries()) {
      await wrapper.findComponent(AppItemCard).trigger('click')
      picker.finish(new File([new Uint8Array(4)], name))
      await uploaded(index + 1)
      await flushPromises()
    }
    await uploaded(4)

    expect(sent.map((body) => body.get('acceptUnreadable'))).toEqual([null, null, null, 'true'])
    expect(store.documentOf('identityFront')).not.toBeNull()
    expect(useSnackbar().current.value?.text).toBe(wrapper.vm.$t('docAcceptedAfterTries'))
  })
})

describe('company contact step', () => {
  const account = (call: Call) =>
    call.method === 'GET' && call.path === ApiEndpoints.me ? { id: 4, email: 'owner@x10.dz', phone: '0661234567' } : undefined

  it('shows the account phone and email and asks for the company contact', async () => {
    const { store } = await load(account)
    store.goTo('contact')
    const wrapper = await mountSuspended(CompanyContactStep)
    const t = wrapper.vm.$t

    expect(inputs(wrapper, true).map((input) => (input.element as HTMLInputElement).value)).toEqual(['0661234567', 'owner@x10.dz'])
    expect(wrapper.text()).toContain(t('regRegistrantContactTitle'))
    expect(wrapper.text()).toContain(t('companyContactInfoTitle'))
    expect(wrapper.text()).toContain(t('regOptionalContactTitle'))
  })

  it('saves both WhatsApp answers and the company email', async () => {
    const { store, calls } = await load((call) => account(call) ?? (call.method === 'PATCH' ? companyProfileJson() : undefined))
    store.goTo('contact')
    const wrapper = await mountSuspended(CompanyContactStep)
    const t = wrapper.vm.$t
    await button(wrapper, t('saveAndContinue')).trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain(t('whatsappChoiceRequired'))
    expect(calls.some((call) => call.method === 'PATCH')).toBe(false)

    await choices(wrapper, t('no'))[0]!.trigger('click')
    await choices(wrapper, t('yes'))[1]!.trigger('click')
    const [phone, email] = inputs(wrapper, false)
    await phone!.setValue('0550 11 22 33')
    await email!.setValue(' Contact@X10.DZ ')
    await button(wrapper, t('saveAndContinue')).trigger('click')
    await flushPromises()

    expect(calls.at(-1)).toMatchObject({
      method: 'PATCH',
      body: {
        accountPhoneWhatsapp: false,
        phone: '0550112233',
        phoneWhatsapp: true,
        whatsapp: '0550112233',
        officialEmail: 'contact@x10.dz',
      },
    })
  })
})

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
