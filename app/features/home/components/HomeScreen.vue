<script setup lang="ts">
import LogoutButton from '~/features/auth/components/LogoutButton.vue'
import AnnouncementCards from '~/features/support/components/AnnouncementCards.vue'
import SupportButton from '~/features/support/components/SupportButton.vue'
import { useSupportStore } from '~/features/support/stores/support.store'
import VerificationNotices from '~/features/verification/components/VerificationNotices.vue'
import VerifiedBadge from '~/features/verification/components/VerifiedBadge.vue'
import { VerificationRoutes } from '~/features/verification/verification.routes'
import { useVerificationStore } from '~/features/verification/stores/verification.store'

const verification = useVerificationStore()
const support = useSupportStore()

const REFRESH_EVERY_MS = 60_000
let timer: ReturnType<typeof setInterval> | null = null

const refresh = () => {
  if (document.visibilityState !== 'visible' || verification.isLoadingFor('loadOverview')) {
    return
  }
  verification.loadOverview()
  support.loadAnnouncements()
}

onMounted(() => {
  verification.loadOverview()
  support.loadAnnouncements()
  timer = setInterval(refresh, REFRESH_EVERY_MS)
  document.addEventListener('visibilitychange', refresh)
  window.addEventListener('focus', refresh)
})

onBeforeUnmount(() => {
  if (timer !== null) {
    clearInterval(timer)
  }
  document.removeEventListener('visibilitychange', refresh)
  window.removeEventListener('focus', refresh)
})
</script>

<template>
  <div class="x10-screen">
    <AppTopBar :title="$t('home')">
      <template #title-suffix>
        <VerifiedBadge v-if="verification.verified" />
      </template>
      <template #actions>
        <SupportButton />
        <AppThemeModeButton />
        <LogoutButton />
      </template>
    </AppTopBar>
    <AnnouncementCards />
    <VerificationNotices />
    <div v-if="verification.verified" class="px-5 pt-4">
      <v-btn :to="VerificationRoutes.editRequests" variant="tonal" color="primary" block>
        {{ $t('editRequestsTitle') }}
      </v-btn>
    </div>
    <div class="flex-grow-1 d-flex align-center justify-center">
      <p class="text-body-medium">{{ $t('comingSoon') }}</p>
    </div>
  </div>
</template>
