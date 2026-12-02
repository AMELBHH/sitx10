import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AppChoiceWrap from '~/components/form/AppChoiceWrap.vue'
import AppStepActions from '~/components/form/AppStepActions.vue'
import AppTotalBadge from '~/components/form/AppTotalBadge.vue'
import AppCountdown from '~/components/feedback/AppCountdown.vue'

describe('AppStepActions', () => {
  it('emits next, back and skip', async () => {
    const wrapper = await mountSuspended(AppStepActions, { props: { showBack: true, showSkip: true } })
    const buttons = wrapper.findAll('button')
    expect(buttons).toHaveLength(3)

    for (const button of buttons) {
      await button.trigger('click')
    }
    expect(Object.keys(wrapper.emitted()).filter((name) => ['next', 'back', 'skip'].includes(name)).sort()).toEqual([
      'back',
      'next',
      'skip',
    ])
  })

  it('disables every button while loading', async () => {
    const wrapper = await mountSuspended(AppStepActions, { props: { showBack: true, loading: true } })
    expect(wrapper.findAll('button').every((button) => button.attributes('disabled') !== undefined)).toBe(true)
  })
})

describe('AppChoiceWrap', () => {
  it('stops adding choices at the maximum', async () => {
    const wrapper = await mountSuspended(AppChoiceWrap, {
      props: {
        'options': ['a', 'b', 'c'],
        'labelOf': (id: string) => id,
        'max': 1,
        'modelValue': ['a'],
        'onUpdate:modelValue': (value: string[]) => wrapper.setProps({ modelValue: value }),
      },
    })
    const chips = wrapper.findAll('.v-chip')

    expect(chips[1]!.classes()).toContain('v-chip--disabled')
    await chips[0]!.trigger('click')
    expect(wrapper.props('modelValue')).toEqual([])
  })
})

describe('AppTotalBadge', () => {
  it('turns green only at 100%', async () => {
    const full = await mountSuspended(AppTotalBadge, { props: { total: 100 } })
    const partial = await mountSuspended(AppTotalBadge, { props: { total: 70 } })

    expect(full.classes()).toContain('x10-badge--success')
    expect(partial.classes()).toContain('x10-badge--warning')
    expect(partial.text()).toContain('70%')
  })
})

describe('AppCountdown', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('counts down and reports the end', async () => {
    vi.useFakeTimers()
    const wrapper = await mountSuspended(AppCountdown, {
      props: { seconds: 2 },
      slots: { default: ({ remaining }: { remaining: number }) => String(remaining) },
    })
    expect(wrapper.text()).toBe('2')

    await vi.advanceTimersByTimeAsync(2000)
    expect(wrapper.text()).toBe('0')
    expect(wrapper.emitted('finished')).toHaveLength(1)
  })
})
