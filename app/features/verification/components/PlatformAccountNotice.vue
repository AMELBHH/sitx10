<script setup lang="ts">
import { mdiWalletOutline } from '@mdi/js'
import { useVerificationStore } from '~/features/verification/stores/verification.store'

const props = withDefaults(defineProps<{ showRip?: boolean }>(), { showRip: true })

const verification = useVerificationStore()
const { t } = useI18n()

const ccp = computed(() => {
  const settings = verification.settings
  return settings === null ? '' : [settings.ccpNumber, settings.ccpKey].filter((part) => part !== '').join(' ')
})
const rip = computed(() => (props.showRip ? (verification.settings?.rip ?? '') : ''))
const visible = computed(() => ccp.value !== '' || rip.value !== '')
</script>

<template>
  <section v-if="visible" class="x10-platform-notice d-flex flex-column ga-3">
    <div class="d-flex align-center ga-3">
      <span class="x10-platform-notice__icon d-flex align-center justify-center flex-shrink-0">
        <v-icon :icon="mdiWalletOutline" size="19" />
      </span>
      <h2 class="x10-platform-notice__title">{{ t('platformAccountsNotice') }}</h2>
    </div>
    <AppCopyRow v-if="ccp" :label="t('platformCcpShort')" :value="ccp" />
    <AppCopyRow v-if="rip" :label="t('platformRibShort')" :value="rip" />
    <p v-if="verification.settings?.instructions" class="x10-platform-notice__text">{{ verification.settings.instructions }}</p>
  </section>
</template>

<style scoped>
.x10-platform-notice {
  padding: 14px;
  border: 1px solid rgb(var(--v-theme-border));
  border-radius: 18px;
  background-color: rgb(var(--v-theme-surface));
}

.x10-platform-notice__icon {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background-color: rgb(var(--v-theme-error-container));
  color: rgb(var(--v-theme-on-error-container));
}

.x10-platform-notice__title {
  color: rgb(var(--v-theme-on-error-container));
  font-size: 0.84375rem;
  font-weight: 800;
  line-height: 1.5;
}

.x10-platform-notice__text {
  color: rgb(var(--v-theme-ink-secondary));
  font-size: 0.78125rem;
  line-height: 1.6;
  white-space: pre-line;
}
</style>
