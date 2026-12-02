import { useAppPreferences } from '~/core/storage/app-preferences'

export const useOnboarding = () => {
  const preferences = useAppPreferences()
  return {
    completed: () => preferences.hasSeenOnboarding(),
    complete: () => preferences.markOnboardingSeen(),
  }
}
