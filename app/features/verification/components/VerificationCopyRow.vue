<script setup lang="ts">
import { mdiContentCopy } from '@mdi/js'
import { useSnackbar } from '~/core/feedback/use-snackbar'

const props = defineProps<{ label: string; value: string }>()

const { t } = useI18n()
const snackbar = useSnackbar()

const copy = async () => {
  await navigator.clipboard.writeText(props.value)
  snackbar.showSuccess(t('copiedToClipboard'))
}
</script>

<template>
  <div class="d-flex align-center py-1">
    <div class="flex-grow-1">
      <p class="text-label-medium text-ink-muted">{{ label }}</p>
      <p class="text-title-medium" dir="ltr">{{ value }}</p>
    </div>
    <v-btn :icon="mdiContentCopy" :aria-label="t('copiedToClipboard')" variant="text" size="small" @click="copy" />
  </div>
</template>
