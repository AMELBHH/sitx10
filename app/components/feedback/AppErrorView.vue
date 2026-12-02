<script setup lang="ts">
import { mdiAlertCircleOutline } from '@mdi/js'

withDefaults(defineProps<{ message: string; retryLabel?: string; icon?: string }>(), {
  retryLabel: undefined,
  icon: mdiAlertCircleOutline,
})
const emit = defineEmits<{ retry: [] }>()
</script>

<template>
  <div class="d-flex flex-column align-center justify-center text-center pa-6 fill-height">
    <v-icon :icon="icon" size="48" color="error" />
    <p class="text-body-large mt-3">{{ message }}</p>
    <v-btn v-if="retryLabel" class="mt-4" block @click="emit('retry')">
      {{ retryLabel }}
    </v-btn>
  </div>
</template>
