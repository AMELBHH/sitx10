<script setup lang="ts">
withDefaults(defineProps<{ question: string; action: string; disabled?: boolean }>(), { disabled: false })
const emit = defineEmits<{ tap: [] }>()
</script>

<template>
  <div class="d-flex flex-wrap align-center justify-center ga-1">
    <span class="text-body-medium text-ink-muted">{{ question }}</span>
    <v-btn
      variant="text"
      color="primary"
      height="40"
      class="text-label-medium font-weight-bold"
      :disabled="disabled"
      @click="emit('tap')"
    >
      {{ action }}
    </v-btn>
  </div>
</template>
