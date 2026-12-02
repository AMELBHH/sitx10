<script setup lang="ts">
import { mdiCalendarCheck, mdiInformationOutline, mdiVideo, mdiNoteEditOutline, mdiReceiptTextOutline, mdiShieldCheckOutline } from '@mdi/js'
import VerificationNoticeFrame from '~/features/verification/components/VerificationNoticeFrame.vue'
import { canJoinCall } from '~/features/verification/types/verification.types'
import type { NoticeKind, VerificationNotice } from '~/features/verification/types/verification.types'

const props = withDefaults(defineProps<{ notice: VerificationNotice; editable?: boolean; joining?: boolean }>(), {
  editable: false,
  joining: false,
})
const emit = defineEmits<{ pay: []; edit: []; join: [] }>()

const { t, locale } = useI18n()

const ICONS: Record<NoticeKind, string> = {
  meeting: mdiCalendarCheck,
  correction: mdiNoteEditOutline,
  dataConfirmed: mdiShieldCheckOutline,
  payment: mdiReceiptTextOutline,
  general: mdiInformationOutline,
  unknown: mdiInformationOutline,
}

const link = computed(() => {
  switch (props.notice.kind) {
    case 'dataConfirmed':
      return t('payRegistrationFee')
    case 'payment':
      return t('paymentUploadAgain')
    default:
      return null
  }
})

const parts = computed(() => {
  const label = link.value
  const text = props.notice.text
  if (label === null) {
    return { before: text, after: '', inline: false }
  }
  const index = text.indexOf(label)
  return index === -1
    ? { before: text, after: '', inline: false }
    : { before: text.slice(0, index), after: text.slice(index + label.length), inline: true }
})

const now = ref(new Date())
let clock: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  clock = setInterval(() => {
    now.value = new Date()
  }, 30_000)
})

onBeforeUnmount(() => {
  if (clock !== null) {
    clearInterval(clock)
  }
})

const joinable = computed(() => props.notice.kind === 'meeting' && canJoinCall(props.notice, now.value))

const meetingAt = computed(() => {
  const date = props.notice.meetingAt
  return date === null
    ? null
    : new Intl.DateTimeFormat(locale.value, { dateStyle: 'full', timeStyle: 'short' }).format(date)
})
</script>

<template>
  <VerificationNoticeFrame :icon="ICONS[notice.kind]">
    <p v-if="meetingAt" class="text-title-small text-accent mb-1">{{ t('noticeMeetingAt', { date: meetingAt }) }}</p>
    <p class="x10-notice-text">
      {{ parts.before }}<button v-if="link && parts.inline" type="button" class="x10-gold-link" @click="emit('pay')">{{ link }}</button>{{ parts.after }}
    </p>
    <button v-if="link && !parts.inline" type="button" class="x10-gold-link mt-1" @click="emit('pay')">{{ link }}</button>
    <button v-if="editable" type="button" class="x10-gold-link d-block mt-2" @click="emit('edit')">{{ t('correctionEdit') }}</button>
    <v-btn
      v-if="joinable"
      color="accent"
      class="mt-3"
      :prepend-icon="mdiVideo"
      :loading="joining"
      block
      @click="emit('join')"
    >
      {{ t('callJoin') }}
    </v-btn>
  </VerificationNoticeFrame>
</template>

<style scoped>
.x10-notice-text {
  white-space: pre-line;
}

.x10-gold-link {
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  font-weight: 700;
  color: rgb(var(--v-theme-primary));
  text-decoration: underline;
  cursor: pointer;
}
</style>
