import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import type { ApiClient } from '~/core/api/api-client'
import { ApiEndpoints } from '~/core/api/endpoints'
import AppRankedPicker from '~/components/form/AppRankedPicker.vue'
import RegistrationOptionalEditor from '~/features/influencer-registration/components/RegistrationOptionalEditor.vue'
import RegistrationStepHeader from '~/features/influencer-registration/components/RegistrationStepHeader.vue'
import AccountsStep from '~/features/influencer-registration/components/steps/AccountsStep.vue'
import ContactStep from '~/features/influencer-registration/components/steps/ContactStep.vue'
import FinancialStep from '~/features/influencer-registration/components/steps/FinancialStep.vue'
import PersonalStep from '~/features/influencer-registration/components/steps/PersonalStep.vue'
import ProfileStep from '~/features/influencer-registration/components/steps/ProfileStep.vue'
import ReviewStep from '~/features/influencer-registration/components/steps/ReviewStep.vue'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'
import { apiErrorBody, fetchError } from '../../core/fetch-error'
import { fakeApi } from '../auth/fakes'
import type { Call } from '../auth/fakes'
import { registrationJson } from './fixtures'

const { setup } = vi.hoisted(() => ({
  setup: { api: null as ApiClient | null, respond: (() => undefined) as (call: Call) => unknown, calls: [] as Call[] },
}))

mockNuxtImport('useNuxtApp', (original) => () => {
  const app = original()
  return new Proxy(app, { get: (target, key) => (key === '$api' ? setup.api : Reflect.get(target, key)) })
})

const load = async (respond: (call: Call) => unknown = () => undefined) => {
  if (setup.api === null) {
    setup.api = fakeApi((call) => {
      setup.calls.push(call)
      return setup.respond(call) ?? (call.path === ApiEndpoints.registrations && call.method === 'GET' ? [] : {})
    }).api
  }
  setup.respond = respond
  setup.calls = []
  const store = useRegistrationStore()
  store.reset()
  await store.load()
  return { store, calls: setup.calls }
}

const button = (wrapper: Awaited<ReturnType<typeof mountSuspended>>, label: string) =>
  wrapper.findAll('button').find((item) => item.text() === label)!

describe('registration step header', () => {
  it('locks later steps until there is a registration', async () => {
    await load()
    const wrapper = await mountSuspended(RegistrationStepHeader)
    const segments = wrapper.findAll('.x10-steps__segment')

    expect(segments).toHaveLength(6)
    expect(segments[0]!.classes()).toContain('x10-steps__segment--done')
    expect(segments[1]!.classes()).toContain('x10-steps__segment--locked')
  })
})

describe('personal step', () => {
  it('asks for the identity document, date and entity type', async () => {
    await load()
    const wrapper = await mountSuspended(PersonalStep)
    await button(wrapper, wrapper.vm.$t('saveAndContinue')).trigger('click')
    await flushPromises()

    expect(wrapper.find('.text-error').exists()).toBe(true)
    expect(setup.calls.every((call) => call.method === 'GET')).toBe(true)
  })

  it('fills the fields from a scanned card', async () => {
    const { store } = await load((call) => {
      if (call.method === 'POST' && call.path === ApiEndpoints.registrations) {
        return registrationJson({ firstName: '', nationalId: '' })
      }
      if (call.method === 'POST') {
        return {
          id: 3,
          type: 'identityFront',
          extracted: { firstName: 'أمال', lastName: 'بن علي', nationalId: '1234 5678 9012 3456 78', birthPlace: 'الجزائر' },
        }
      }
      return undefined
    })
    const wrapper = await mountSuspended(PersonalStep)
    await store.uploadDocument('identityFront', new File([new Uint8Array(4)], 'id.jpg'))
    await flushPromises()

    const values = wrapper.findAll('input').map((input) => (input.element as HTMLInputElement).value)
    expect(values).toContain('أمال')
    expect(values).toContain('123456789012345678')
    expect(values).toContain('الجزائر')
  })
})

describe('profile step', () => {
  it('saves categories, levels and address order', async () => {
    const { store, calls } = await load((call) => {
      if (call.method === 'GET' && call.path === ApiEndpoints.registrations) {
        return [registrationJson({ primaryCategories: [], contentLanguages: [], addressLanguages: [] })]
      }
      if (call.method === 'PATCH') {
        return registrationJson()
      }
      return undefined
    })
    store.goTo('profile')
    const wrapper = await mountSuspended(ProfileStep)
    const t = wrapper.vm.$t

    await wrapper.findAll('.v-chip').find((chip) => chip.text() === t('catBeauty'))!.trigger('click')
    const boxes = wrapper.findAll('input[type="checkbox"]')
    await boxes[0]!.setValue(true)
    await button(wrapper, t('saveAndContinue')).trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain(t('regChooseLevel'))

    await wrapper.findAll('.v-chip').find((chip) => chip.text().startsWith(t('levelGood')))!.trigger('click')
    await wrapper.findAll('.v-chip').find((chip) => chip.text() === t('langArabic'))!.trigger('click')
    await button(wrapper, t('saveAndContinue')).trigger('click')
    await flushPromises()

    expect(calls.at(-1)).toMatchObject({
      method: 'PATCH',
      body: {
        primaryCategories: ['beauty'],
        contentLanguages: [{ code: 'arabic', level: 'good' }],
        addressLanguages: ['arabic'],
      },
    })
    expect(store.step).toBe('contact')
  })
})

describe('AppRankedPicker', () => {
  it('adds, reorders and removes items', async () => {
    let value: string[] = ['a']
    const wrapper = await mountSuspended(AppRankedPicker, {
      props: {
        'options': ['a', 'b', 'c'],
        'labelOf': (id: string) => id.toUpperCase(),
        'max': 2,
        'modelValue': value,
        'onUpdate:modelValue': (next: string[]) => {
          value = next
          wrapper.setProps({ modelValue: next })
        },
      },
    })
    await wrapper.findAll('.v-chip').find((chip) => chip.text() === 'B')!.trigger('click')
    expect(value).toEqual(['a', 'b'])
    expect(wrapper.findAll('.v-chip').every((chip) => chip.classes().includes('v-chip--disabled'))).toBe(true)
    await wrapper.findAll('.x10-ranked')[1]!.findAll('button')[0]!.trigger('click')
    expect(value).toEqual(['b', 'a'])
  })
})

const withRegistration = (extra: (call: Call) => unknown = () => undefined) => (call: Call) => {
  const answer = extra(call)
  if (answer !== undefined) {
    return answer
  }
  if (call.method === 'GET' && call.path === ApiEndpoints.registrations) {
    return [registrationJson({ phone: '', whatsapp: '', email: '' })]
  }
  if (call.method === 'GET' && call.path === ApiEndpoints.me) {
    return { id: 9, email: 'me@x10.dz', phone: '0661234567' }
  }
  return undefined
}

describe('contact step', () => {
  it('fills phone, whatsapp and email from the account', async () => {
    const { store } = await load(withRegistration())
    store.goTo('contact')
    const wrapper = await mountSuspended(ContactStep)
    const values = wrapper.findAll('input').map((input) => (input.element as HTMLInputElement).value)

    expect(values.filter((value) => value === '0661234567')).toHaveLength(2)
    expect(values).toContain('me@x10.dz')
  })
})

describe('accounts step', () => {
  vi.stubGlobal('visualViewport', { width: 400, height: 800, scale: 1, offsetTop: 0, offsetLeft: 0, addEventListener: () => {}, removeEventListener: () => {} })

  it('asks for a screenshot when the platform gives no numbers', async () => {
    const { store } = await load(
      withRegistration((call) =>
        call.method === 'POST' && call.path === ApiEndpoints.socialAccounts(5)
          ? { id: 3, platform: 'tiktok', url: 'https://tiktok.com/@a', source: 'manual' }
          : undefined,
      ),
    )
    store.goTo('accounts')
    const wrapper = await mountSuspended(AccountsStep)
    await wrapper.find('input[type="url"]').setValue('tiktok.com/@a')
    await button(wrapper, wrapper.vm.$t('regSocialSubmit')).trigger('click')
    await flushPromises()

    expect(store.socialAccounts).toHaveLength(1)
    expect(document.body.textContent).toContain(wrapper.vm.$t('socialScreenshotHint'))
    await button(wrapper, wrapper.vm.$t('next')).trigger('click')
    expect(wrapper.text()).toContain(wrapper.vm.$t('regSocialNeedsDetails'))
    expect(store.step).toBe('accounts')
  })

  it('shows the duplicate error under the link', async () => {
    const { store } = await load(
      withRegistration((call) => {
        if (call.method === 'POST' && call.path === ApiEndpoints.socialAccounts(5)) {
          throw fetchError(400, apiErrorBody('validation_failed', '', { url: ['duplicate'] }))
        }
        return undefined
      }),
    )
    store.goTo('accounts')
    const wrapper = await mountSuspended(AccountsStep)
    await wrapper.find('input[type="url"]').setValue('instagram.com/a')
    await button(wrapper, wrapper.vm.$t('regSocialSubmit')).trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain(wrapper.vm.$t('regSocialDuplicate'))
  })
})

describe('financial step', () => {
  it('needs one account before moving on', async () => {
    const { store } = await load(withRegistration())
    store.goTo('financial')
    const wrapper = await mountSuspended(FinancialStep)
    await button(wrapper, wrapper.vm.$t('next')).trigger('click')

    expect(wrapper.text()).toContain(wrapper.vm.$t('finEmpty'))
    expect(store.step).toBe('financial')
  })
})

describe('accounts step extras', () => {
  const withAccount = (extra: (call: Call) => unknown = () => undefined) =>
    withRegistration((call) => {
      if (call.method === 'GET' && call.path === ApiEndpoints.socialAccounts(5)) {
        return [{ id: 3, platform: 'youtube', url: 'https://youtube.com/@amel', accountName: 'Amel', followers: 1200, source: 'auto' }]
      }
      return extra(call)
    })

  it('saves the bio and ad content with the accounts, then moves on', async () => {
    const { store, calls } = await load(withAccount((call) => (call.method === 'PATCH' ? registrationJson({ bio: 'صانعة محتوى' }) : undefined)))
    store.goTo('accounts')
    const wrapper = await mountSuspended(AccountsStep)
    await wrapper.find('textarea').setValue('صانعة محتوى')
    await button(wrapper, wrapper.vm.$t('next')).trigger('click')
    await flushPromises()

    expect(calls.at(-1)).toMatchObject({ method: 'PATCH', body: { bio: 'صانعة محتوى', contentTypes: [] } })
    expect(store.step).toBe('financial')
  })

  it('moves on without saving when nothing changed', async () => {
    const { store, calls } = await load(withAccount())
    store.goTo('accounts')
    const wrapper = await mountSuspended(AccountsStep)
    await button(wrapper, wrapper.vm.$t('next')).trigger('click')
    await flushPromises()

    expect(calls.some((call) => call.method === 'PATCH')).toBe(false)
    expect(store.step).toBe('financial')
  })

  it('no longer asks for the audience', async () => {
    await load(withAccount())
    const wrapper = await mountSuspended(AccountsStep)

    expect(wrapper.text()).toContain(wrapper.vm.$t('regPortfolioTitle'))
    expect(wrapper.text()).not.toContain(wrapper.vm.$t('regAudienceTitle'))
  })
})

describe('optional page editor', () => {
  it('saves the bio and stays on the page', async () => {
    const { store, calls } = await load(withRegistration((call) => (call.method === 'PATCH' ? registrationJson({ bio: 'نبذة' }) : undefined)))
    const before = store.step
    const wrapper = await mountSuspended(RegistrationOptionalEditor)
    await wrapper.find('textarea').setValue('نبذة')
    await button(wrapper, wrapper.vm.$t('save')).trigger('click')
    await flushPromises()

    expect(calls.at(-1)).toMatchObject({ method: 'PATCH', body: { bio: 'نبذة' } })
    expect(store.step).toBe(before)
  })
})

describe('review step', () => {
  it('needs both consents before submitting', async () => {
    const { store, calls } = await load(withRegistration())
    store.goTo('review')
    const wrapper = await mountSuspended(ReviewStep)
    expect(wrapper.findAll('.x10-review')).toHaveLength(5)

    await button(wrapper, wrapper.vm.$t('submit')).trigger('click')
    expect(wrapper.text()).toContain(wrapper.vm.$t('acceptAllConsents'))
    expect(calls.some((call) => call.path === ApiEndpoints.submitRegistration(5))).toBe(false)
  })
})
