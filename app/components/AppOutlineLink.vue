<script setup lang="ts">
defineProps<{ to: string; label: string; icon?: string }>()
</script>

<template>
  <NuxtLink :to="to" class="x10-outline-link x10-press d-flex align-center justify-center ga-2">
    <v-icon v-if="icon" :icon="icon" size="18" />
    {{ label }}
  </NuxtLink>
</template>

<style scoped>
.x10-outline-link {
  align-self: stretch;
  height: 44px;
  border: 1px solid rgb(var(--v-theme-gold));
  border-radius: 14px;
  background-color: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-primary-container));
  font-size: 0.875rem;
  font-weight: 800;
  text-decoration: none;
}

.x10-outline-link:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}
</style>
