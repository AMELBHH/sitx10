<script setup lang="ts" generic="T extends string">
import type { FilterOption } from '~/features/campaigns/types/campaigns.types'

defineProps<{ options: readonly FilterOption<T>[]; label: string }>()
const selected = defineModel<T>({ required: true })
</script>

<template>
  <div class="x10-filters d-flex ga-2" role="group" :aria-label="label">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="x10-filter d-flex align-center ga-2 flex-shrink-0"
      :class="{ 'x10-filter--selected': option.value === selected }"
      :aria-pressed="option.value === selected"
      @click="selected = option.value"
    >
      {{ option.label }}
      <span
        v-if="option.count !== null"
        class="x10-filter__count d-flex align-center justify-center"
        :class="{ 'x10-filter__count--highlight': option.highlight }"
      >
        {{ option.count }}
      </span>
    </button>
  </div>
</template>

<style scoped>
.x10-filters {
  margin-inline: -16px;
  padding-inline: 16px;
  overflow-x: auto;
  scrollbar-width: none;
}

.x10-filters::-webkit-scrollbar {
  display: none;
}

.x10-filter {
  height: 36px;
  padding-inline: 14px;
  border: 1px solid rgb(var(--v-theme-border));
  border-radius: 999px;
  background-color: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-ink-secondary));
  font: inherit;
  font-size: 0.8125rem;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background-color var(--x10-motion-fast) var(--x10-ease-enter),
    color var(--x10-motion-fast) var(--x10-ease-enter);
}

.x10-filter:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}

.x10-filter--selected {
  border-color: rgb(var(--v-theme-on-primary-container));
  background-color: rgb(var(--v-theme-on-primary-container));
  color: rgb(var(--v-theme-primary-container));
  font-weight: 800;
}

.x10-filter__count {
  min-width: 20px;
  height: 20px;
  padding-inline: 6px;
  border-radius: 999px;
  background-color: rgb(var(--v-theme-surface-high));
  color: rgb(var(--v-theme-ink-secondary));
  font-size: 0.71875rem;
  font-weight: 800;
}

.x10-filter__count--highlight {
  background-color: rgb(var(--v-theme-primary-container));
  color: rgb(var(--v-theme-on-primary-container));
}
</style>
