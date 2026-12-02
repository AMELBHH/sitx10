<script setup lang="ts">
defineProps<{ icon: string }>()
</script>

<template>
  <div class="x10-notice-frame d-flex ga-3 pa-4 rounded-lg">
    <v-icon :icon="icon" color="accent" size="22" class="flex-shrink-0" />
    <div class="flex-grow-1 text-body-medium">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.x10-notice-frame {
  border: 1px solid rgb(var(--v-theme-accent));
  background-color: rgba(var(--v-theme-accent), 0.06);
}
</style>
