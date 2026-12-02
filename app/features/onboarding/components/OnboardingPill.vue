<script setup lang="ts">
withDefaults(defineProps<{ icon: string; label: string; filled?: boolean }>(), { filled: false })
</script>

<template>
  <div
    class="x10-pill d-inline-flex align-center ga-1 rounded-pill px-3 py-2"
    :class="filled ? 'x10-pill--filled bg-gold-gradient' : 'x10-pill--outlined bg-surface'"
  >
    <v-icon :icon="icon" size="16" />
    <span class="text-label-medium font-weight-bold text-no-wrap">{{ label }}</span>
  </div>
</template>

<style scoped>
.x10-pill--filled {
  color: rgb(var(--v-theme-on-gold));
  box-shadow: 0 6px 18px color-mix(in srgb, rgb(var(--v-theme-primary)) 35%, transparent);
}

.x10-pill--outlined {
  color: rgb(var(--v-theme-primary));
  border: 1px solid color-mix(in srgb, rgb(var(--v-theme-primary)) 35%, transparent);
  box-shadow: 0 6px 18px color-mix(in srgb, rgb(var(--v-theme-primary)) 12%, transparent);
}
</style>
