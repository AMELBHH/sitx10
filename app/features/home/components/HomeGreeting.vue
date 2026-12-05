<script setup lang="ts">
import { mdiCheckDecagram } from '@mdi/js'

defineProps<{ name: string; verified: boolean }>()
</script>

<template>
  <section>
    <h1 class="x10-greeting__name">{{ name }}</h1>
    <AppStatusChip
      :label="verified ? $t('verified') : $t('homeNotVerified')"
      :tone="verified ? 'success' : 'neutral'"
      :icon="verified ? mdiCheckDecagram : undefined"
      class="mt-1"
    />
  </section>
</template>

<style scoped>
.x10-greeting__name {
  font-size: 1.375rem;
  font-weight: 800;
  line-height: 1.3;
  overflow-wrap: anywhere;
}
</style>
