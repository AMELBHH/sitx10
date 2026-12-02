import { useAuthStore } from '~/features/auth/stores/auth.store'
import type { AuthAction } from '~/features/auth/types/auth.types'

export const useAuthListener = (actions: readonly AuthAction[], handler: () => void) => {
  const auth = useAuthStore()
  watch(
    () => auth.status,
    (current, previous) => {
      if (current !== previous && auth.action !== null && actions.includes(auth.action)) {
        handler()
      }
    },
  )
}
