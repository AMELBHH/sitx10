import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it, vi } from 'vitest'
import { useTokenStorage } from '~/core/auth/use-token-storage'
import HomeScreen from '~/features/home/components/HomeScreen.vue'

const { navigate } = vi.hoisted(() => ({ navigate: vi.fn() }))

mockNuxtImport('navigateTo', () => navigate)

describe('HomeScreen', () => {
  it('signs out and goes back to login', async () => {
    useTokenStorage().saveTokens({ access: 'a', refresh: 'r' })
    const wrapper = await mountSuspended(HomeScreen)

    expect(wrapper.text()).toContain(useNuxtApp().$i18n.t('comingSoon'))
    await wrapper.find(`[aria-label="${useNuxtApp().$i18n.t('logout')}"]`).trigger('click')

    expect(useTokenStorage().hasSession()).toBe(false)
    expect(navigate).toHaveBeenCalledWith('/login', { replace: true })
  })
})
