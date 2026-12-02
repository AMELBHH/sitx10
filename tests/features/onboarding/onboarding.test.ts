import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import { alignTo } from '~/features/onboarding/align'
import PageDots from '~/features/onboarding/components/PageDots.vue'
import { useOnboarding } from '~/features/onboarding/composables/use-onboarding'

describe('alignTo', () => {
  it('places the child like Flutter Align', () => {
    expect(alignTo(-1, -1)).toEqual({ left: '0%', top: '0%', origin: 'translate(0%, 0%)' })
    expect(alignTo(0, 0.5)).toEqual({ left: '50%', top: '75%', origin: 'translate(-50%, -75%)' })
  })
})

describe('PageDots', () => {
  it('stretches the dot of the current page', async () => {
    const wrapper = await mountSuspended(PageDots, { props: { count: 3, page: 1 } })
    const widths = wrapper.findAll('.x10-dot').map((dot) => dot.attributes('style'))

    expect(widths[1]).toContain('width: 30px')
    expect(widths[0]).toContain('width: 8px')
  })
})

describe('useOnboarding', () => {
  it('remembers that onboarding was seen', () => {
    const onboarding = useOnboarding()
    onboarding.complete()

    expect(onboarding.completed()).toBe(true)
  })
})
