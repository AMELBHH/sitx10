import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import SignupPage from '~/pages/signup.vue'

describe('signup page', () => {
  it('asks only for the email, phone and password', async () => {
    const wrapper = await mountSuspended(SignupPage)
    const t = wrapper.vm.$t

    expect(wrapper.findAll('input')).toHaveLength(3)
    expect(wrapper.find('input[autocomplete="name"]').exists()).toBe(false)
    expect(wrapper.text()).not.toContain(t('username'))
  })
})
