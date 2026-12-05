<script setup lang="ts">
import {
  mdiCalendar,
  mdiCalendarCheck,
  mdiCancel,
  mdiEmailCheckOutline,
  mdiFaceAgent,
  mdiFileSearchOutline,
  mdiHomeOutline,
  mdiNoteEditOutline,
  mdiRefresh,
} from '@mdi/js'
import type { VerificationStatus } from '~/core/enums/verification-status'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { ltr } from '~/core/utils/text'
import LogoutButton from '~/features/auth/components/LogoutButton.vue'
import { FreelancerRoutes, freelancerDestinationFor } from '~/features/freelancer-registration/freelancer.routes'
import { useFreelancerStore } from '~/features/freelancer-registration/stores/freelancer.store'

type StatusView = { readonly icon: string; readonly color: string; readonly title: string; readonly body: string }

const freelancer = useFreelancerStore()
const { locale } = useI18n()
const { showRegistrationFailure } = useFailureFeedback()

const current = computed(() => freelancer.registration)
const refreshing = computed(() => freelancer.isLoadingFor('load'))

const viewOf = (status: VerificationStatus): StatusView => {
  switch (status) {
    case 'underReview':
      return { icon: mdiFileSearchOutline, color: 'info', title: 'statusUnderReviewTitle', body: 'regSubmittedMessage' }
    case 'meetingRequired':
      return { icon: mdiFaceAgent, color: 'warning', title: 'statusMeetingRequiredTitle', body: 'statusMeetingRequiredBody' }
    case 'meetingScheduled':
      return { icon: mdiCalendarCheck, color: 'primary', title: 'statusMeetingScheduledTitle', body: 'statusMeetingScheduledBody' }
    case 'needsChanges':
      return { icon: mdiNoteEditOutline, color: 'warning', title: 'statusNeedsChangesTitle', body: 'statusNeedsChangesBody' }
    case 'rejected':
      return { icon: mdiCancel, color: 'error', title: 'statusRejectedTitle', body: 'statusRejectedBody' }
    default:
      return { icon: mdiEmailCheckOutline, color: 'success', title: 'statusSubmittedTitle', body: 'regSubmittedMessage' }
  }
}

const view = computed(() => (current.value === null ? null : viewOf(current.value.status)))
const meetingDay = computed(() =>
  freelancer.meeting === null
    ? ''
    : new Intl.DateTimeFormat(locale.value, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(
        freelancer.meeting.scheduledAt,
      ),
)
const meetingTime = computed(() =>
  freelancer.meeting === null
    ? ''
    : ltr(new Intl.DateTimeFormat(locale.value, { hour: 'numeric', minute: '2-digit' }).format(freelancer.meeting.scheduledAt)),
)
const iconStyle = computed(() => ({
  backgroundColor: `color-mix(in srgb, rgb(var(--v-theme-${view.value?.color ?? 'primary'})) 12%, transparent)`,
}))

watch(
  () => [freelancer.action, freelancer.status] as const,
  () => {
    const failure = freelancer.failure
    if (freelancer.didSucceed('load')) {
      const destination = freelancerDestinationFor(freelancer.registration)
      if (destination === FreelancerRoutes.form || freelancer.registration?.status === 'verified') {
        navigateTo(destination, { replace: true })
      }
    }
    else if (freelancer.status === 'failure' && failure) {
      showRegistrationFailure(failure)
    }
  },
)

onMounted(() => {
  if (!freelancer.loaded) {
    freelancer.load()
  }
  else if (freelancer.registration === null) {
    navigateTo(FreelancerRoutes.form, { replace: true })
  }
})
</script>

<template>
  <div v-if="current === null || view === null" class="x10-screen">
    <AppSkeletonStatus :title="$t('flRegistrationTitle')" />
  </div>
  <div v-else class="x10-screen">
    <AppTopBar :title="$t('flRegistrationTitle')">
      <template #actions>
        <LogoutButton />
      </template>
    </AppTopBar>
    <div class="px-6 py-5 x10-content mx-auto">
      <div class="d-flex justify-center mt-8">
        <div class="x10-status-icon rounded-circle d-flex align-center justify-center" :style="iconStyle">
          <v-icon :icon="view.icon" :color="view.color" size="48" />
        </div>
      </div>
      <h1 class="text-headline-small text-center mt-6">{{ $t(view.title) }}</h1>
      <p class="x10-status-body text-body-medium text-ink-secondary text-center mt-3">{{ $t(view.body) }}</p>
      <AppItemCard
        v-if="current.status === 'meetingScheduled' && freelancer.meeting !== null"
        class="mt-6"
        :icon="mdiCalendar"
        :title="meetingDay"
        :subtitle="meetingTime"
      />
      <div class="d-flex flex-column ga-3 mt-8">
        <AppPrimaryButton
          v-if="current.status === 'needsChanges'"
          :label="$t('regEditFile')"
          :icon="mdiNoteEditOutline"
          @click="navigateTo(FreelancerRoutes.form)"
        />
        <v-btn
          v-if="current.status !== 'needsChanges' && current.status !== 'rejected'"
          block
          variant="outlined"
          color="primary"
          :prepend-icon="mdiHomeOutline"
          @click="navigateTo(FreelancerRoutes.home)"
        >
          {{ $t('regGoHome') }}
        </v-btn>
        <v-btn block variant="outlined" color="primary" :disabled="refreshing" @click="freelancer.load()">
          <template #prepend>
            <AppLoader v-if="refreshing" small />
            <v-icon v-else :icon="mdiRefresh" />
          </template>
          {{ $t('refreshStatus') }}
        </v-btn>
      </div>
    </div>
  </div>
</template>

<style scoped>
.x10-status-icon {
  width: 96px;
  height: 96px;
}

.x10-status-body {
  white-space: pre-line;
}
</style>
