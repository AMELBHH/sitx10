<script setup lang="ts">
import { useSessionEndedRedirect } from '~/features/auth/composables/use-session-ended-redirect'
import LegalConsentGate from '~/features/support/components/LegalConsentGate.vue'

const { t } = useI18n()
const head = useLocaleHead()

useHead({
  title: () => t('appName'),
  htmlAttrs: {
    lang: () => head.value.htmlAttrs.lang,
    dir: () => head.value.htmlAttrs.dir,
  },
})

useSessionEndedRedirect()
</script>

<template>
  <v-app>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <AppSnackbarHost />
    <AppConfirmDialog />
    <AppNoticeDialog />
    <AppDocumentSourceSheet />
    <LegalConsentGate />
  </v-app>
</template>
