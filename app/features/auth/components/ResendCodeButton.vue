<script setup lang="ts">
import { ltr } from '~/core/utils/text'

withDefaults(defineProps<{ round: number; seconds: number; enabled?: boolean }>(), { enabled: true })
const emit = defineEmits<{ resend: [] }>()

const format = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
</script>

<template>
  <AppCountdown :key="round" :seconds="seconds">
    <template #default="{ remaining }">
      <p v-if="remaining > 0" class="text-body-small text-center py-3">
        {{ $t('resendCodeIn', { time: ltr(format(remaining)) }) }}
      </p>
      <div v-else class="d-flex justify-center">
        <v-btn
          variant="text"
          color="primary"
          height="40"
          class="text-label-medium font-weight-bold"
          :disabled="!enabled"
          @click="emit('resend')"
        >
          {{ $t('resendCode') }}
        </v-btn>
      </div>
    </template>
  </AppCountdown>
</template>
