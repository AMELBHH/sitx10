export const THEME_PREFERENCES = ['system', 'light', 'dark'] as const
export type ThemePreference = (typeof THEME_PREFERENCES)[number]

export const SUPPORTED_LOCALES = ['ar', 'en', 'fr'] as const
export type AppLocale = (typeof SUPPORTED_LOCALES)[number]
export const FALLBACK_LOCALE: AppLocale = 'ar'

const ONE_YEAR = 60 * 60 * 24 * 365
const options = { maxAge: ONE_YEAR, sameSite: 'lax' as const }

const isThemePreference = (value: unknown): value is ThemePreference =>
  THEME_PREFERENCES.includes(value as ThemePreference)

const isLocale = (value: unknown): value is AppLocale =>
  SUPPORTED_LOCALES.includes(value as AppLocale)

export const useAppPreferences = () => {
  const launched = useCookie<boolean>('x10_launched', options)
  const language = useCookie<string | null>('x10_locale', options)
  const lastEmail = useCookie<string | null>('x10_last_email', options)
  const theme = useCookie<string | null>('x10_theme', options)
  const onboardingSeen = useCookie<boolean>('x10_onboarding_seen', options)

  return {
    isFirstLaunch: () => launched.value !== true,
    markLaunched: () => {
      launched.value = true
    },
    languageCode: (): AppLocale | null => (isLocale(language.value) ? language.value : null),
    setLanguageCode: (code: AppLocale) => {
      language.value = code
    },
    lastEmail: () => lastEmail.value ?? null,
    setLastEmail: (email: string) => {
      lastEmail.value = email
    },
    themeMode: (): ThemePreference => (isThemePreference(theme.value) ? theme.value : 'system'),
    setThemeMode: (mode: ThemePreference) => {
      theme.value = mode
    },
    hasSeenOnboarding: () => onboardingSeen.value === true,
    markOnboardingSeen: () => {
      onboardingSeen.value = true
    },
  }
}
