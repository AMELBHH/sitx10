import { useSnackbar } from '~/core/feedback/use-snackbar'
import { AuthRoutes } from '~/features/auth/auth.routes'
import { useAuthStore } from '~/features/auth/stores/auth.store'

export const useSessionEndedRedirect = () => {
  const auth = useAuthStore()
  const { t } = useI18n()
  const snackbar = useSnackbar()

  watch(
    () => auth.action,
    async (current, previous) => {
      if (current !== 'sessionEnded' || previous === current) {
        return
      }
      const message = auth.sessionEndReason === 'suspended' ? t('accountSuspended') : t('errorSessionExpired')
      await navigateTo(AuthRoutes.login, { replace: true })
      snackbar.showInfo(message)
    },
  )
}
