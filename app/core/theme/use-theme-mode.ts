import { useAppPreferences } from '~/core/storage/app-preferences'
import type { ThemePreference } from '~/core/storage/app-preferences'

export const useThemeMode = () => {
  const theme = useTheme()
  const preferences = useAppPreferences()
  const isDark = computed(() => theme.current.value.dark)

  const setMode = (mode: ThemePreference) => {
    preferences.setThemeMode(mode)
    theme.change(mode)
  }

  const toggle = () => setMode(isDark.value ? 'light' : 'dark')

  return { isDark, setMode, toggle }
}
