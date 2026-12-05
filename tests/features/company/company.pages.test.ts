import { mountSuspended } from '@nuxt/test-utils/runtime'
import { createPinia, setActivePinia } from 'pinia'
import { describe, expect, it } from 'vitest'
import CompanyStepHeader from '~/features/company/components/CompanyStepHeader.vue'
import { useCompanyStore } from '~/features/company/stores/company.store'

describe('CompanyStepHeader', () => {
  it('shows the step counter and locks steps until a type is chosen', async () => {
    setActivePinia(createPinia())
    const wrapper = await mountSuspended(CompanyStepHeader)
    const segments = wrapper.findAll('.x10-steps__segment')

    expect(wrapper.text()).toContain('1')
    expect(segments[0]!.classes()).toContain('x10-steps__segment--done')
    expect(segments[1]!.classes()).toContain('x10-steps__segment--locked')

    await wrapper.findAll('button')[3]!.trigger('click')
    expect(useCompanyStore().step).toBe('type')
  })
})
