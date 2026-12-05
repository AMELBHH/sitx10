<script setup lang="ts">
import { mdiCalendarMonthOutline, mdiVideo } from '@mdi/js'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { useVerificationStore } from '~/features/verification/stores/verification.store'
import { canJoinCall, meetingNotice } from '~/features/verification/types/verification.types'
import { VerificationRoutes } from '~/features/verification/verification.routes'

const verification = useVerificationStore()
const { showFailure } = useFailureFeedback()
const { t, locale } = useI18n()

const notice = computed(() => meetingNotice(verification.overview))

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

const meetingAt = computed(() => {
  const date = notice.value?.meetingAt ?? null
  return date === null ? '' : new Intl.DateTimeFormat(locale.value, { dateStyle: 'full', timeStyle: 'short' }).format(date)
})

const joinable = computed(() => notice.value !== null && canJoinCall(notice.value, now.value))
const joining = computed(() => verification.isLoadingFor('joinCall'))

const join = async () => {
  const meetingId = notice.value?.meetingId ?? null
  if (meetingId === null) {
    return
  }
  await verification.joinCall(meetingId)
  if (verification.didSucceed('joinCall') && verification.call !== null) {
    await navigateTo(VerificationRoutes.call)
    return
  }
  const failure = verification.failure
  if (failure !== null) {
    showFailure(failure)
  }
}
</script>

<template>
  <section v-if="notice" class="x10-meeting d-flex flex-column ga-3">
    <div class="d-flex align-center ga-3">
      <span class="x10-meeting__icon d-flex align-center justify-center flex-shrink-0">
        <v-icon :icon="mdiCalendarMonthOutline" size="20" />
      </span>
      <div class="flex-grow-1 min-w-0">
        <p class="x10-meeting__title">{{ t('verificationMeetingTitle') }}</p>
        <p class="x10-meeting__date">{{ t('noticeMeetingAt', { date: meetingAt }) }}</p>
      </div>
    </div>
    <v-btn v-if="joinable" :prepend-icon="mdiVideo" :loading="joining" height="44" block @click="join">
      {{ t('callJoin') }}
    </v-btn>
  </section>
</template>

<style scoped>
.x10-meeting {
  padding: 12px 14px;
  border: 1px solid rgb(var(--v-theme-border-strong));
  border-radius: 18px;
  background-color: rgb(var(--v-theme-surface));
}

.x10-meeting__icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background-color: rgb(var(--v-theme-primary-container));
  color: rgb(var(--v-theme-on-primary-container));
}

.x10-meeting__title {
  font-size: 0.875rem;
  font-weight: 800;
}

.x10-meeting__date {
  margin-top: 2px;
  color: rgb(var(--v-theme-ink-secondary));
  font-size: 0.75rem;
}
</style>
