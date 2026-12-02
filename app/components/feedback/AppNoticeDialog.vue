<script setup lang="ts">
import { useNotice } from '~/core/feedback/use-notice'

const { notice, close } = useNotice()

const visible = computed({
  get: () => notice.value !== null,
  set: (value) => {
    if (!value) {
      close()
    }
  },
})
</script>

<template>
  <v-dialog v-model="visible" max-width="520" scrollable>
    <v-card v-if="notice" rounded="xxl" class="pa-2">
      <div class="d-flex justify-center pt-4">
        <v-icon :icon="notice.icon" :color="notice.color" size="48" />
      </div>
      <v-card-title class="text-title-large text-center text-wrap">{{ notice.title }}</v-card-title>
      <v-card-text class="text-body-medium x10-notice-body">{{ notice.body }}</v-card-text>
      <v-card-actions class="justify-end">
        <v-btn variant="flat" color="secondary" height="40" class="px-4" @click="close()">{{ notice.close }}</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.x10-notice-body {
  white-space: pre-line;
}
</style>
