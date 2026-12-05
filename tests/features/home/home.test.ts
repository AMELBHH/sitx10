import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { VApp } from 'vuetify/components'
import { useTokenStorage } from '~/core/auth/use-token-storage'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import HomeShell from '~/features/home/components/HomeShell.vue'
import HomeTile from '~/features/home/components/HomeTile.vue'
import { menuFor } from '~/features/home/home.menus'
import { HomeRoutes, navFor } from '~/features/home/home.routes'
import { clientTiles, freelancerTiles, influencerTiles } from '~/features/home/home.tiles'

const { navigate } = vi.hoisted(() => ({ navigate: vi.fn() }))

mockNuxtImport('navigateTo', () => navigate)

const counts = { new: 3, negotiating: 2, awaitingStart: 1, awaitingDelivery: 0, awaitingPublish: 0, disputed: 0 }

describe('home tiles and menus', () => {
  it('shows the influencer counts and links each tile to its filter', () => {
    const tiles = influencerTiles(counts)

    expect(tiles.map((tile) => tile.count)).toEqual([3, 2, 0, 1, 0, 0, 0, null, null])
    expect(tiles[0]).toMatchObject({ tone: 'gold', to: `${HomeRoutes.influencer.ads}?filter=new` })
    expect(tiles.find((tile) => tile.key === 'tileDisputedWork')?.tone).toBe('alert')
    expect(tiles.find((tile) => tile.key === 'tileContracts')?.to).toBeNull()
  })

  it('keeps the client and freelancer shortcuts in the order of the design', () => {
    expect(clientTiles().map((tile) => tile.key)).toEqual([
      'tileInfluencersList',
      'tileCustomPromotion',
      'homeNavAgreements',
      'tileGenerateAccounts',
    ])
    expect(clientTiles()[2]?.to).toBe(HomeRoutes.client.agreements)
    expect(freelancerTiles()).toHaveLength(11)
    expect(freelancerTiles().filter((tile) => tile.count !== null).every((tile) => tile.count === 0)).toBe(true)
  })

  it('builds the bottom navigation per role', () => {
    expect(navFor('influencer').map((item) => item.tab)).toEqual(['home', 'ads', 'profile', 'finance'])
    expect(navFor('client').map((item) => item.to)).toEqual([
      HomeRoutes.client.home,
      HomeRoutes.client.finance,
      HomeRoutes.client.profile,
      HomeRoutes.client.agreements,
    ])
  })

  it('links the side menu to the pages that exist', () => {
    const influencer = menuFor('influencer')
    expect(influencer.primary.find((item) => item.key === 'menuRejectedAds')?.to).toBe('/creator/ads?filter=rejected')
    expect(influencer.platform.find((item) => item.key === 'menuHelp')?.to).toBe('/support')
    expect(menuFor('client').primary).toHaveLength(8)
    expect(menuFor('freelancer').platform.map((item) => item.key)).toContain('menuBenefits')
  })
})

describe('home shell', () => {
  it('signs out from the side menu and goes back to login', async () => {
    useTokenStorage().saveTokens({ access: 'a', refresh: 'r' })
    const Page = defineComponent({
      render: () => h(VApp, () => h(HomeShell, { role: 'influencer', tab: 'home', name: 'Amal' })),
    })
    const wrapper = await mountSuspended(Page)
    const logout = wrapper.findAll('button').find((button) => button.text() === useNuxtApp().$i18n.t('logout'))

    expect(logout).toBeDefined()
    await logout?.trigger('click')

    expect(useTokenStorage().hasSession()).toBe(false)
    expect(navigate).toHaveBeenCalledWith('/login', { replace: true })
  })

  it('says a tile without a page is coming soon', async () => {
    const wrapper = await mountSuspended(HomeTile, {
      props: { tile: { key: 'tileClients', label: 'tileClients', icon: '', tone: 'shortcut', count: null, to: null } },
    })
    await wrapper.find('button').trigger('click')

    expect(useSnackbar().current.value?.text).toBe(useNuxtApp().$i18n.t('comingSoon'))
  })
})
