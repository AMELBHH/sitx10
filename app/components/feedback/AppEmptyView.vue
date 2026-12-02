<script setup lang="ts">
import { mdiInboxOutline } from '@mdi/js'

withDefaults(defineProps<{ title: string; subtitle?: string; icon?: string }>(), {
  subtitle: undefined,
  icon: mdiInboxOutline,
})
</script>

<template>
  <div class="d-flex flex-column align-center justify-center text-center pa-6 fill-height">
    <v-icon :icon="icon" size="56" color="border-strong" />
    <p class="text-title-medium mt-3">{{ title }}</p>
    <p v-if="subtitle" class="text-body-medium text-ink-secondary mt-2">{{ subtitle }}</p>
    <div v-if="$slots.action" class="mt-4">
      <slot name="action" />
    </div>
  </div>
</template>
