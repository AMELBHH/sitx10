<script setup lang="ts">
import { failureMessage } from '~/core/errors/failure-message'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { useAppLocale } from '~/core/localization/use-app-locale'
import { useAppPreferences } from '~/core/storage/app-preferences'
import { AuthRoutes, homeFor } from '~/features/auth/auth.routes'
import { useAuthStore } from '~/features/auth/stores/auth.store'
import { OnboardingRoutes } from '~/features/onboarding/onboarding.routes'

definePageMeta({ public: true })

const auth = useAuthStore()
const locale = useAppLocale()
const preferences = useAppPreferences()
const { translate } = useFailureFeedback()

const failure = computed(() => (auth.action === 'checkSession' && auth.status === 'failure' ? auth.failure : null))

const start = async () => {
  await Promise.all([auth.checkSession(), new Promise((resolve) => setTimeout(resolve, 600))])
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
      <div class="x10-splash d-flex flex-column align-center">
        <img src="/images/logo.png" :alt="$t('appName')" class="x10-splash-logo">
        <AppLoader small class="mt-12" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.x10-splash {
  animation: x10-splash-in 450ms cubic-bezier(0.215, 0.61, 0.355, 1) both;
}

.x10-splash-logo {
  width: 200px;
  height: auto;
}

@keyframes x10-splash-in {
  from {
    opacity: 0;
    transform: scale(0.9);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
