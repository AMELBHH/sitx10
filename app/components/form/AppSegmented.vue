<script setup lang="ts" generic="T extends string">
defineProps<{ options: readonly { value: T; label: string }[] }>()
const model = defineModel<T>({ required: true })
</script>

<template>
  <div class="x10-segmented d-flex rounded-pill" role="radiogroup">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      role="radio"
      :aria-checked="model === option.value"
      class="x10-segment flex-grow-1 text-label-large"
      :class="{ 'x10-segment--selected': model === option.value }"
      @click="model = option.value"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<style scoped>
.x10-segmented {
  border: 1px solid rgb(var(--v-theme-border-strong));
  overflow: hidden;
}

.x10-segment {
  flex-basis: 0;
  min-height: 40px;
  padding: 0 12px;
  border: 0;
  background: transparent;
  color: rgb(var(--v-theme-on-surface));
  cursor: pointer;
  transition: background-color 150ms;
}

.x10-segment + .x10-segment {
  border-inline-start: 1px solid rgb(var(--v-theme-border-strong));
}

.x10-segment--selected {
  background-color: rgb(var(--v-theme-primary-container));
  color: rgb(var(--v-theme-on-primary-container));
}
</style>
