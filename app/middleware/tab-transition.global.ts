import { MOTION } from '~/core/theme/motion'
import { homeTabIndex } from '~/features/home/home.routes'

export default defineNuxtRouteMiddleware((to, from) => {
  const target = homeTabIndex(to.path)
  const origin = homeTabIndex(from.path)
  if (target === null || origin === null || target === origin) {
    return
  }
  to.meta.pageTransition = {
    name: target > origin ? 'x10-tab-forward' : 'x10-tab-back',
    mode: 'out-in',
    duration: { enter: MOTION.page, leave: MOTION.press },
  }
})
