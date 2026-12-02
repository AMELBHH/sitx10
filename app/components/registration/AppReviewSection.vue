<script setup lang="ts">
import { mdiPencilOutline } from '@mdi/js'

defineProps<{ title: string; rows: readonly (readonly [string, string])[] }>()
const emit = defineEmits<{ edit: [] }>()
</script>

<template>
  <div class="x10-review mt-4 px-4 pt-2 pb-4 rounded-lg">
    <div class="d-flex align-center">
      <p class="flex-grow-1 text-title-small text-primary ma-0">{{ title }}</p>
      <v-btn
        variant="text"
        color="primary"
        height="40"
        class="text-label-medium font-weight-bold"
        :prepend-icon="mdiPencilOutline"
        @click="emit('edit')"
      >
        {{ $t('edit') }}
      </v-btn>
    </div>
    <p v-if="rows.length === 0" class="text-body-medium ma-0">—</p>
    <div v-for="([label, value], index) in rows" :key="index" class="d-flex ga-3 pt-2">
      <p class="x10-review-label text-body-small text-ink-secondary ma-0">{{ label }}</p>
      <p class="x10-review-value text-body-medium ma-0">{{ value.trim() === '' ? '—' : value }}</p>
    </div>
  </div>
</template>

<style scoped>
.x10-review {
  background-color: rgb(var(--v-theme-surface));
  border: 1px solid rgb(var(--v-theme-border));
}

.x10-review-label {
  flex: 2 1 0;
  min-width: 0;
}

.x10-review-value {
  flex: 3 1 0;
  min-width: 0;
  overflow-wrap: anywhere;
  white-space: pre-line;
}
</style>
