<script setup lang="ts">
import { useConfirm } from '~/core/feedback/use-confirm'

const { pending, answer } = useConfirm()

const visible = computed({
  get: () => pending.value !== null,
  set: (value) => {
    if (!value) {
      answer(false)
    }
  },
})
</script>

<template>
  <v-dialog v-model="visible">
    <v-card v-if="pending" rounded="xxl" class="pa-2">
      <v-card-title class="text-title-medium text-wrap">{{ pending.title }}</v-card-title>
      <v-card-text class="text-body-medium">{{ pending.body }}</v-card-text>
      <v-card-actions class="justify-end ga-2">
        <v-btn variant="text" color="primary" height="40" class="text-label-medium font-weight-bold" @click="answer(false)">
          {{ pending.cancel }}
        </v-btn>
        <v-btn height="40" class="px-4" @click="answer(true)">{{ pending.confirm }}</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
