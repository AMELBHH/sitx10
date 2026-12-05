<script setup lang="ts">
import { mdiWalletOutline } from '@mdi/js'
import { useVerificationStore } from '~/features/verification/stores/verification.store'

const verification = useVerificationStore()
const { t } = useI18n()

const settings = computed(() => verification.settings)
const visible = computed(() => {
  const value = settings.value
  return value !== null && (value.ccpNumber !== '' || value.rip !== '' || value.accountHolder !== '')
})
</script>

<template>
  <AppSectionCard v-if="settings && visible" strong>
    <template #header>
      <span class="x10-platform-card__icon d-flex align-center justify-center flex-shrink-0">
        <v-icon :icon="mdiWalletOutline" size="19" />
      </span>
      <h2 class="x10-platform-card__title">{{ t('paymentAccountTitle') }}</h2>
    </template>
    <AppCopyRow v-if="settings.accountHolder" :label="t('paymentAccountHolder')" :value="settings.accountHolder" :copyable="false" :ltr="false" />
    <AppCopyRow v-if="settings.ccpNumber" :label="t('paymentCcp')" :value="settings.ccpNumber" />
    <AppCopyRow v-if="settings.ccpKey" :label="t('paymentCcpKey')" :value="settings.ccpKey" :copyable="false" />
    <AppCopyRow v-if="settings.rip" :label="t('paymentRip')" :value="settings.rip" />
    <p v-if="settings.instructions" class="x10-platform-card__text">{{ settings.instructions }}</p>
  </AppSectionCard>
</template>

<style scoped>
.x10-platform-card__icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background-color: rgb(var(--v-theme-primary-container));
  color: rgb(var(--v-theme-on-primary-container));
}

.x10-platform-card__title {
  font-size: 1rem;
  font-weight: 800;
}

.x10-platform-card__text {
  color: rgb(var(--v-theme-ink-secondary));
  font-size: 0.78125rem;
  line-height: 1.6;
  white-space: pre-line;
}
</style>
