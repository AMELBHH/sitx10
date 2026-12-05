export const HOME_ROLES = ['influencer', 'client', 'freelancer'] as const
export type HomeRole = (typeof HOME_ROLES)[number]

export const HOME_TABS = ['home', 'ads', 'agreements', 'profile', 'finance'] as const
export type HomeTab = (typeof HOME_TABS)[number]

export const TILE_TONES = ['gold', 'plain', 'alert', 'shortcut'] as const
export type TileTone = (typeof TILE_TONES)[number]

export type HomeTile = {
  readonly key: string
  readonly label: string
  readonly icon: string
  readonly tone: TileTone
  readonly count: number | null
  readonly to: string | null
}

export type HomeLink = {
  readonly key: string
  readonly label: string
  readonly icon: string
  readonly to: string | null
}

export type HomeNavItem = {
  readonly tab: HomeTab
  readonly label: string
  readonly icon: string
  readonly to: string
}

export type HomeMenu = {
  readonly primary: readonly HomeLink[]
  readonly platform: readonly HomeLink[]
}
