<script setup lang="ts">
import { isFullPercent, percentText } from '~/core/utils/percent'
import { ltr } from '~/core/utils/text'

const props = defineProps<{ total: number }>()
const ok = computed(() => isFullPercent(props.total))
</script>

<template>
  <span
    class="d-inline-flex px-3 py-1 rounded-pill text-label-medium x10-badge"
    :class="ok ? 'x10-badge--success' : 'x10-badge--warning'"
  >
    {{ $t('percentTotal', { total: ltr(`${percentText(total)}%`) }) }}
  </span>
</template>

<style scoped>
.x10-badge--success {
  color: rgb(var(--v-theme-success));
  background-color: color-mix(in srgb, rgb(var(--v-theme-success)) 12%, transparent);
}

.x10-badge--warning {
  color: rgb(var(--v-theme-warning));
  background-color: color-mix(in srgb, rgb(var(--v-theme-warning)) 12%, transparent);
}
</style>
