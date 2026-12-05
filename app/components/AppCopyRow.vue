<script setup lang="ts">
import { mdiContentCopy } from '@mdi/js'
import { useSnackbar } from '~/core/feedback/use-snackbar'

const props = withDefaults(defineProps<{ label: string; value: string; copyable?: boolean; ltr?: boolean }>(), {
  copyable: true,
  ltr: true,
})

const { t } = useI18n()
const snackbar = useSnackbar()

const copy = async () => {
  try {
    await navigator.clipboard.writeText(props.value)
    snackbar.showSuccess(t('copiedToClipboard'))
  }
  catch {
    snackbar.showError(t('copyFailed'))
  }
}
</script>

<template>
  <div class="x10-copy-row d-flex align-center ga-2" :class="{ 'x10-copy-row--action': copyable }">
    <span class="x10-copy-row__label flex-shrink-0">{{ label }}</span>
    <span class="x10-copy-row__value flex-grow-1" :dir="ltr ? 'ltr' : undefined">{{ value }}</span>
    <button v-if="copyable" type="button" class="x10-copy-row__button x10-press" :aria-label="t('copyValue', { label })" :title="t('copyValue', { label })" @click="copy">
      <v-icon :icon="mdiContentCopy" size="18" />
    </button>
  </div>
</template>

<style scoped>
.x10-copy-row {
  min-height: 44px;
  padding: 10px 12px;
  border-radius: 12px;
  background-color: rgb(var(--v-theme-surface-low));
}

.x10-copy-row--action {
  padding-block: 6px;
  padding-inline-end: 6px;
}

.x10-copy-row__label {
  color: rgb(var(--v-theme-ink-secondary));
  font-size: 0.8125rem;
}

.x10-copy-row__value {
  min-width: 0;
  font-size: 0.875rem;
  font-weight: 700;
  text-align: end;
  overflow-wrap: anywhere;
}

[dir='rtl'] .x10-copy-row__value[dir='ltr'] {
  text-align: left;
}

.x10-copy-row__button {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 8px;
  background-color: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-ink-secondary));
  cursor: pointer;
}

.x10-copy-row__button:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}
</style>
