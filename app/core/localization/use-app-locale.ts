import { FALLBACK_LOCALE, SUPPORTED_LOCALES, useAppPreferences } from '~/core/storage/app-preferences'
import type { AppLocale } from '~/core/storage/app-preferences'

export const useAppLocale = () => {
  const { locale, setLocale } = useI18n()
  const preferences = useAppPreferences()

  const current = computed<AppLocale>(() =>
    SUPPORTED_LOCALES.includes(locale.value as AppLocale) ? (locale.value as AppLocale) : FALLBACK_LOCALE,
  )

  const change = async (code: AppLocale) => {
    preferences.setLanguageCode(code)
    await setLocale(code)
  }

  return {
    current,
    hasSelectedLanguage: () => preferences.languageCode() !== null,
    change,
  }
}
