<script setup lang="ts">
import { mdiFileDocumentCheckOutline } from '@mdi/js'
import { useTokenStorage } from '~/core/auth/use-token-storage'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { AuthRoutes } from '~/features/auth/auth.routes'
import { useAuthStore } from '~/features/auth/stores/auth.store'
import { useLegalStore } from '~/features/support/stores/legal.store'

const route = useRoute()
const { t } = useI18n()
const { showFailure } = useFailureFeedback()
const tokens = useTokenStorage()
const legal = useLegalStore()
const auth = useAuthStore()

const agreed = ref(false)
const expanded = ref(0)
const open = computed(() => legal.pending.length > 0 && !route.meta.public && tokens.hasSession())
const accepting = computed(() => legal.isLoadingFor('accept'))

const check = (force = false) => {
  if (route.meta.public || !tokens.hasSession()) {
    legal.forget()
    return
  }
  legal.checkPending(force)
}

const onVisible = () => {
  if (document.visibilityState === 'visible') {
    check()
  }
}

const accept = async () => {
  await legal.accept()
  if (legal.didSucceed('accept')) {
    agreed.value = false
    return
  }
  if (legal.failure) {
    showFailure(legal.failure)
    await legal.checkPending(true)
  }
}

const logout = async () => {
  auth.logout()
  legal.forget()
  await navigateTo(AuthRoutes.login, { replace: true })
}

watch(
  () => route.path,
  () => check(),
)

onMounted(() => {
  check(true)
  document.addEventListener('visibilitychange', onVisible)
})

onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', onVisible)
})
</script>

<template>
  <v-dialog :model-value="open" persistent scrollable max-width="640" :fullscreen="$vuetify.display.xs">
    <v-card :border="false">
      <v-card-title class="d-flex align-center ga-2 pt-5 px-5">
        <v-icon :icon="mdiFileDocumentCheckOutline" color="primary" />
        <span class="text-title-medium text-wrap">{{ t('legalUpdatedTitle') }}</span>
      </v-card-title>
      <v-card-text class="px-5">
        <p class="text-body-medium mb-4">{{ t('legalUpdatedBody') }}</p>
        <v-expansion-panels v-model="expanded" variant="accordion">
          <v-expansion-panel v-for="document in legal.pending" :key="document.id">
            <v-expansion-panel-title>
              {{ document.title }}
              <span class="text-body-small text-ink-secondary ms-2">{{ t('legalVersion', { version: document.version }) }}</span>
            </v-expansion-panel-title>
            <v-expansion-panel-text>
              <p class="text-body-medium x10-pre-line">{{ document.body }}</p>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>
        <v-checkbox v-model="agreed" :label="t('legalAgree')" :disabled="accepting" hide-details class="mt-3" />
      </v-card-text>
      <v-card-actions class="flex-column align-stretch ga-2 px-5 pb-5">
        <AppPrimaryButton :label="t('legalAccept')" :loading="accepting" :disabled="!agreed" @click="accept" />
        <v-btn variant="text" :disabled="accepting" @click="logout">{{ t('logout') }}</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.x10-pre-line {
  white-space: pre-line;
}
</style>
