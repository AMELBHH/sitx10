export type Palette = {
  readonly dark: boolean
  readonly background: string
  readonly surfaceLow: string
  readonly surface: string
  readonly surfaceHigh: string
  readonly surfaceHighest: string
  readonly border: string
  readonly borderStrong: string
  readonly textPrimary: string
  readonly textSecondary: string
  readonly textMuted: string
  readonly textDisabled: string
  readonly primary: string
  readonly onPrimary: string
  readonly primaryContainer: string
  readonly onPrimaryContainer: string
  readonly goldFill: string
  readonly onGoldFill: string
  readonly goldGradient: readonly [string, string, string]
  readonly error: string
  readonly onError: string
  readonly errorContainer: string
  readonly onErrorContainer: string
  readonly success: string
  readonly warning: string
  readonly info: string
  readonly accent: string
}

export const GOLD = {
  metallic: '#D4AF37',
  champagne: '#F3DE95',
  antique: '#9C7A24',
  rich: '#C9A23F',
  deep: '#A8822A',
  ink: '#1A1405',
  errorStrong: '#E24444',
  successStrong: '#1F6B3A',
  white: '#FFFFFF',
} as const

export const DARK_PALETTE: Palette = {
  dark: true,
  background: '#0B0A08',
  surfaceLow: '#12100C',
  surface: '#17140F',
  surfaceHigh: '#1E1A14',
  surfaceHighest: '#29241B',
  border: '#2E281E',
  borderStrong: '#433A2B',
  textPrimary: '#F6F1E7',
  textSecondary: '#C9C1B1',
  textMuted: '#9C9383',
  textDisabled: '#6B6355',
  primary: GOLD.metallic,
  onPrimary: GOLD.ink,
  primaryContainer: '#2A2210',
  onPrimaryContainer: '#F1D98A',
  goldFill: GOLD.metallic,
  onGoldFill: GOLD.ink,
  goldGradient: [GOLD.champagne, GOLD.metallic, GOLD.deep],
  error: '#FF6B6B',
  onError: '#1A0505',
  errorContainer: '#3A1A18',
  onErrorContainer: '#FFB4AB',
  success: '#4ADE80',
  warning: '#F5B042',
  info: '#6EA8FF',
  accent: '#B98AFF',
}

export const LIGHT_PALETTE: Palette = {
  dark: false,
  background: '#FBF8F1',
  surfaceLow: '#F7F2E7',
  surface: '#FFFFFF',
  surfaceHigh: '#F3EDE0',
  surfaceHighest: '#EAE2D0',
  border: '#E7DDC8',
  borderStrong: '#CDBF9F',
  textPrimary: '#1B1812',
  textSecondary: '#574F42',
  textMuted: '#7E7462',
  textDisabled: '#ADA28D',
  primary: GOLD.antique,
  onPrimary: '#FFFFFF',
  primaryContainer: '#F6EBCB',
  onPrimaryContainer: '#5A4410',
  goldFill: GOLD.rich,
  onGoldFill: GOLD.ink,
  goldGradient: ['#E8CB72', GOLD.rich, GOLD.antique],
  error: '#C62828',
  onError: '#FFFFFF',
  errorContainer: '#FCE8E6',
  onErrorContainer: '#8C1D18',
  success: '#15803D',
  warning: '#B45309',
  info: '#2563EB',
  accent: '#7C3AED',
}
