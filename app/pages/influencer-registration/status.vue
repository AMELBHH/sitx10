<script setup lang="ts">
import {
  mdiCalendar,
  mdiCalendarCheck,
  mdiCancel,
  mdiChartLine,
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
import { canEditOptional } from '~/features/influencer-registration/registration.access'
import { RegistrationRoutes, registrationDestinationFor } from '~/features/influencer-registration/registration.routes'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'

type StatusView = { readonly icon: string; readonly color: string; readonly title: string; readonly body: string }

const registration = useRegistrationStore()
const { locale } = useI18n()
const { showRegistrationFailure } = useFailureFeedback()

const current = computed(() => registration.registration)
const refreshing = computed(() => registration.isLoadingFor('load'))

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
  registration.meeting === null
    ? ''
    : new Intl.DateTimeFormat(locale.value, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(
        registration.meeting.scheduledAt,
      ),
)
const meetingTime = computed(() =>
  registration.meeting === null
    ? ''
    : ltr(new Intl.DateTimeFormat(locale.value, { hour: 'numeric', minute: '2-digit' }).format(registration.meeting.scheduledAt)),
)
const iconStyle = computed(() => ({
  backgroundColor: `color-mix(in srgb, rgb(var(--v-theme-${view.value?.color ?? 'primary'})) 12%, transparent)`,
}))

watch(
  () => [registration.action, registration.status] as const,
  () => {
    const failure = registration.failure
    if (registration.didSucceed('load')) {
      const destination = registrationDestinationFor(registration.registration)
      if (destination === RegistrationRoutes.form || registration.registration?.status === 'verified') {
        navigateTo(destination, { replace: true })
      }
    }
    else if (registration.status === 'failure' && failure) {
      showRegistrationFailure(failure)
    }
  },
)

onMounted(() => {
  if (!registration.loaded) {
    registration.load()
  }
  else if (registration.registration === null) {
    navigateTo(RegistrationRoutes.form, { replace: true })
  }
})
</script>

<template>
  <div v-if="current === null || view === null" class="x10-screen">
    <AppSkeletonStatus :title="$t('registrationTitle')" />
  </div>
  <div v-else class="x10-screen">
    <AppTopBar :title="$t('registrationTitle')">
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
        v-if="current.status === 'meetingScheduled' && registration.meeting !== null"
        class="mt-6"
        :icon="mdiCalendar"
        :title="meetingDay"
        :subtitle="meetingTime"
      />
      <div class="d-flex flex-column ga-3 mt-8">
        <v-btn
          v-if="canEditOptional(current)"
          block
          variant="outlined"
          color="primary"
          @click="navigateTo(RegistrationRoutes.optional)"
        >
          <template #prepend>
            <v-icon :icon="mdiChartLine" color="accent" />
          </template>
          {{ $t('regCompleteOptional') }}
        </v-btn>
        <AppPrimaryButton
          v-if="current.status === 'needsChanges'"
          :label="$t('regEditFile')"
          :icon="mdiNoteEditOutline"
          @click="navigateTo(RegistrationRoutes.form)"
        />
        <v-btn
          v-if="current.status !== 'needsChanges' && current.status !== 'rejected'"
          block
          variant="outlined"
          color="primary"
          :prepend-icon="mdiHomeOutline"
          @click="navigateTo(RegistrationRoutes.creatorHome)"
        >
          {{ $t('regGoHome') }}
        </v-btn>
        <v-btn block variant="outlined" color="primary" :disabled="refreshing" @click="registration.load()">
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
