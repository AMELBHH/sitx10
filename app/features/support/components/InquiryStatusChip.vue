<script setup lang="ts">
import type { InquiryStatus } from '~/features/support/types/support.types'

const props = defineProps<{ status: InquiryStatus }>()
const { t } = useI18n()

const LABELS: Record<InquiryStatus, string> = {
  open: 'inquiryStatusOpen',
  answered: 'inquiryStatusAnswered',
  closed: 'inquiryStatusClosed',
  unknown: 'inquiryStatusOpen',
}

const COLORS: Record<InquiryStatus, string> = {
  open: 'warning',
  answered: 'success',
  closed: 'default',
  unknown: 'default',
}

const label = computed(() => t(LABELS[props.status]))
</script>

<template>
  <v-chip :color="COLORS[status]" size="small" variant="tonal">{{ label }}</v-chip>
</template>
