<script setup lang="ts">
import { mdiMagnify } from '@mdi/js'

defineProps<{ label: string; placeholder: string }>()
const emit = defineEmits<{ submit: [] }>()
const query = defineModel<string>({ default: '' })
</script>

<template>
  <form role="search" class="x10-search d-flex align-center ga-2" @submit.prevent="emit('submit')">
    <v-icon :icon="mdiMagnify" size="20" color="ink-muted" />
    <input v-model="query" type="search" class="x10-search__input" :aria-label="label" :placeholder="placeholder" enterkeyhint="search">
  </form>
</template>

<style scoped>
.x10-search {
  height: 44px;
  padding-inline: 14px;
  border: 1px solid rgb(var(--v-theme-border));
  border-radius: 14px;
  background-color: rgb(var(--v-theme-surface));
  transition: border-color var(--x10-motion-fast) var(--x10-ease-enter);
}

.x10-search:focus-within {
  border-color: rgb(var(--v-theme-primary));
}

.x10-search__input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: rgb(var(--v-theme-on-surface));
  font: inherit;
  font-size: 0.875rem;
}

.x10-search__input::placeholder {
  color: rgb(var(--v-theme-ink-muted));
  opacity: 1;
}

.x10-search__input::-webkit-search-cancel-button {
  cursor: pointer;
}
</style>
