<script setup lang="ts">
withDefaults(defineProps<{ label: string; value: string; ltr?: boolean }>(), { ltr: false })
</script>

<template>
  <div class="x10-info-row d-flex justify-space-between ga-3">
    <span class="x10-info-row__label flex-shrink-0">{{ label }}</span>
    <span class="x10-info-row__value" :dir="ltr ? 'ltr' : undefined">{{ value }}</span>
  </div>
</template>

<style scoped>
.x10-info-row {
  padding-block: 9px;
  font-size: 0.875rem;
}

.x10-info-row + .x10-info-row {
  border-top: 1px solid rgb(var(--v-theme-border));
}

.x10-info-row__label {
  max-width: 50%;
  color: rgb(var(--v-theme-ink-muted));
}

.x10-info-row__value {
  min-width: 0;
  font-weight: 800;
  text-align: end;
  overflow-wrap: anywhere;
}

[dir='rtl'] .x10-info-row__value[dir='ltr'] {
  text-align: left;
}
</style>
