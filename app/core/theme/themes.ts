import type { ThemeDefinition } from 'vuetify'
import { DARK_PALETTE, GOLD, LIGHT_PALETTE } from './palette'
import type { Palette } from './palette'

export const THEME_NAMES = ['light', 'dark'] as const

const toTheme = (p: Palette): ThemeDefinition => ({
  dark: p.dark,
  colors: {
    'background': p.background,
    'on-background': p.textPrimary,
    'surface': p.surface,
    'on-surface': p.textPrimary,
    'surface-bright': p.surface,
    'surface-light': p.surfaceHigh,
    'surface-variant': p.surfaceHighest,
    'on-surface-variant': p.textSecondary,
    'surface-low': p.surfaceLow,
    'surface-high': p.surfaceHigh,
    'surface-highest': p.surfaceHighest,
    'primary': p.primary,
    'on-primary': p.onPrimary,
    'primary-container': p.primaryContainer,
    'on-primary-container': p.onPrimaryContainer,
    'secondary': p.goldFill,
    'on-secondary': p.onGoldFill,
    'gold': p.goldFill,
    'on-gold': p.onGoldFill,
    'gold-highlight': GOLD.white,
    'error': p.error,
    'on-error': p.onError,
    'error-container': p.errorContainer,
    'on-error-container': p.onErrorContainer,
    'success': p.success,
    'warning': p.warning,
    'info': p.info,
    'accent': p.accent,
    'border': p.border,
    'border-strong': p.borderStrong,
    'ink-secondary': p.textSecondary,
    'ink-muted': p.textMuted,
    'ink-disabled': p.textDisabled,
    'error-strong': GOLD.errorStrong,
    'on-error-strong': GOLD.white,
    'success-strong': GOLD.successStrong,
    'on-success-strong': GOLD.white,
  },
  variables: {
    'border-color': p.borderStrong,
    'border-opacity': 1,
    'gold-gradient-1': p.goldGradient[0],
    'gold-gradient-2': p.goldGradient[1],
    'gold-gradient-3': p.goldGradient[2],
  },
})

export const themes: Record<(typeof THEME_NAMES)[number], ThemeDefinition> = {
  light: toTheme(LIGHT_PALETTE),
  dark: toTheme(DARK_PALETTE),
}
