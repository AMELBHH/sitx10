import { useTokenStorage } from '~/core/auth/use-token-storage'
import { AuthRoutes } from '~/features/auth/auth.routes'

export default defineNuxtRouteMiddleware((to) => {
  if (to.meta.public || to.path === AuthRoutes.login || useTokenStorage().hasSession()) {
    return
  }
  return navigateTo(AuthRoutes.login, { replace: true })
})
