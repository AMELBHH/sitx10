import { mdiAccountOutline, mdiBriefcaseOutline, mdiBullhornOutline, mdiHomeOutline, mdiWalletOutline } from '@mdi/js'
import { HOME_ROLES } from '~/features/home/types/home.types'
import type { HomeNavItem, HomeRole } from '~/features/home/types/home.types'

export const HomeRoutes = {
  influencer: { home: '/creator/home', ads: '/creator/ads', profile: '/creator/profile', finance: '/creator/finance' },
  client: {
    home: '/advertiser/home',
    agreements: '/advertiser/agreements',
    profile: '/advertiser/profile',
    finance: '/advertiser/finance',
  },
  freelancer: {
    home: '/freelancer/home',
    agreements: '/freelancer/agreements',
    profile: '/freelancer/profile',
    finance: '/freelancer/finance',
  },
} as const

export const listRouteFor = (role: HomeRole): string =>
  role === 'influencer' ? HomeRoutes.influencer.ads : HomeRoutes[role].agreements

export const filteredListRoute = (role: HomeRole, filter: string) => `${listRouteFor(role)}?filter=${filter}`

export const navFor = (role: HomeRole): readonly HomeNavItem[] => {
  if (role === 'influencer') {
    const routes = HomeRoutes.influencer
    return [
      { tab: 'home', label: 'home', icon: mdiHomeOutline, to: routes.home },
      { tab: 'ads', label: 'homeNavAds', icon: mdiBullhornOutline, to: routes.ads },
      { tab: 'profile', label: 'homeNavProfile', icon: mdiAccountOutline, to: routes.profile },
      { tab: 'finance', label: 'homeNavFinance', icon: mdiWalletOutline, to: routes.finance },
    ]
  }
  const routes = HomeRoutes[role]
  return [
    { tab: 'home', label: 'home', icon: mdiHomeOutline, to: routes.home },
    { tab: 'finance', label: 'homeNavFinance', icon: mdiWalletOutline, to: routes.finance },
    { tab: 'profile', label: 'homeNavProfile', icon: mdiAccountOutline, to: routes.profile },
    { tab: 'agreements', label: 'homeNavAgreements', icon: mdiBriefcaseOutline, to: routes.agreements },
  ]
}

export const homeTabIndex = (path: string): number | null => {
  for (const role of HOME_ROLES) {
    const index = navFor(role).findIndex((item) => item.to === path)
    if (index >= 0) {
      return index
    }
  }
  return null
}
