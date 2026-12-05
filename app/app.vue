<script setup lang="ts">
import { useSessionEndedRedirect } from '~/features/auth/composables/use-session-ended-redirect'
import LegalConsentGate from '~/features/support/components/LegalConsentGate.vue'

const { t } = useI18n()
const head = useLocaleHead()
const route = useRoute()
const { siteUrl } = useRuntimeConfig().public

useHead({
  title: () => t('seoTitle'),
  htmlAttrs: {
    lang: () => head.value.htmlAttrs.lang,
    dir: () => head.value.htmlAttrs.dir,
  },
  link: () => (siteUrl ? [{ rel: 'canonical', href: `${siteUrl}${route.path}` }] : []),
})

useSeoMeta({
  description: () => t('seoDescription'),
  ogTitle: () => t('seoTitle'),
  ogDescription: () => t('seoDescription'),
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
    <AppThemeSwipe />
  </v-app>
</template>
