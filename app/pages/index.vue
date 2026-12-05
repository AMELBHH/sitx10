<script setup lang="ts">
import { failureMessage } from '~/core/errors/failure-message'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { useAppLocale } from '~/core/localization/use-app-locale'
import { useAppPreferences } from '~/core/storage/app-preferences'
import { MOTION } from '~/core/theme/motion'
import { AuthRoutes, homeFor } from '~/features/auth/auth.routes'
import { useAuthStore } from '~/features/auth/stores/auth.store'
import { OnboardingRoutes } from '~/features/onboarding/onboarding.routes'

definePageMeta({ public: true })

const auth = useAuthStore()
const locale = useAppLocale()
const preferences = useAppPreferences()
const { translate } = useFailureFeedback()

const failure = computed(() => (auth.action === 'checkSession' && auth.status === 'failure' ? auth.failure : null))

const splashDuration = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? MOTION.splashReduced : MOTION.splash

const start = async () => {
  await Promise.all([auth.checkSession(), new Promise((resolve) => setTimeout(resolve, splashDuration()))])
  if (auth.status === 'failure') {
    return
  }
  if (!locale.hasSelectedLanguage()) {
    await navigateTo(AuthRoutes.chooseLanguage, { replace: true })
    return
  }
  if (auth.role !== null) {
    await navigateTo(homeFor(auth.role), { replace: true })
    return
  }
  await navigateTo(preferences.hasSeenOnboarding() ? AuthRoutes.login : OnboardingRoutes.onboarding, { replace: true })
}

onMounted(start)
</script>

<template>
  <div class="x10-screen">
    <AppErrorView v-if="failure" :message="failureMessage(translate, failure)" :retry-label="$t('retry')" @retry="start" />
    <div v-else class="d-flex flex-column align-center justify-center flex-grow-1">
      <AppBrandMark animated :label="$t('appName')" class="x10-splash-mark" />
    </div>
  </div>
</template>

<style scoped>
.x10-splash-mark {
  width: min(220px, 58vw);
  height: auto;
}
</style>
