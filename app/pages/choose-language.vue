<script setup lang="ts">
import { useCanGoBack } from '~/core/navigation/use-can-go-back'
import { useAppLocale } from '~/core/localization/use-app-locale'
import { useAppPreferences } from '~/core/storage/app-preferences'
import { AuthRoutes } from '~/features/auth/auth.routes'
import LanguageCard from '~/features/auth/components/LanguageCard.vue'
import { LANGUAGES } from '~/features/auth/languages'
import { OnboardingRoutes } from '~/features/onboarding/onboarding.routes'

definePageMeta({ public: true })

const locale = useAppLocale()
const preferences = useAppPreferences()
const router = useRouter()
const canGoBack = useCanGoBack()

const next = async () => {
  await locale.change(locale.current.value)
  if (canGoBack()) {
    router.back()
    return
  }
  await navigateTo(preferences.hasSeenOnboarding() ? AuthRoutes.login : OnboardingRoutes.onboarding, { replace: true })
}
</script>

<template>
  <div class="x10-screen">
    <AppTopBar :title="$t('selectLanguage')">
      <template #actions>
        <AppThemeModeButton />
      </template>
    </AppTopBar>
    <div class="flex-grow-1 d-flex flex-column ga-3 pa-5">
      <LanguageCard
        v-for="language in LANGUAGES"
        :key="language.code"
        :flag="language.flag"
        :title="language.name"
        :subtitle="language.subtitle"
        :selected="locale.current.value === language.code"
        @select="locale.change(language.code)"
      />
    </div>
    <div class="pa-5">
      <AppPrimaryButton :label="$t('continueText')" @click="next" />
    </div>
  </div>
</template>
