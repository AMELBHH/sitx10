<script setup lang="ts">
import { useSnackbar } from '~/core/feedback/use-snackbar'

const { current, hide } = useSnackbar()

const COLORS = { error: 'error-strong', success: 'success-strong', info: 'surface-highest' } as const

const color = computed(() => COLORS[current.value?.tone ?? 'info'])

const open = computed({
  get: () => current.value !== null,
  set: (value) => {
    if (!value) {
      hide()
    }
  },
})
</script>

<template>
  <v-snackbar
    :key="current?.id"
    v-model="open"
    :color="color"
    :timeout="4000"
    location="bottom"
  >
    <span class="text-body-medium x10-snackbar-text" @click="hide()">{{ current?.text }}</span>
  </v-snackbar>
</template>

<style scoped>
.x10-snackbar-text {
  cursor: pointer;
}
</style>
