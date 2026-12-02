<script setup lang="ts">
import { mdiTextBoxSearchOutline } from '@mdi/js'

withDefaults(defineProps<{ title: string; text: string; icon?: string }>(), { icon: mdiTextBoxSearchOutline })
</script>

<template>
  <div class="x10-scan d-flex align-start ga-3 pa-4 rounded-lg">
    <v-icon :icon="icon" color="primary" />
    <div class="flex-grow-1">
      <p class="text-title-small">{{ title }}</p>
      <p class="text-body-small mt-1">{{ text }}</p>
    </div>
  </div>
</template>

<style scoped>
.x10-scan {
  background-color: color-mix(in srgb, rgb(var(--v-theme-primary)) 10%, transparent);
  border: 1px solid color-mix(in srgb, rgb(var(--v-theme-primary)) 40%, transparent);
}
</style>
