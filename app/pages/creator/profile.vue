<script setup lang="ts">
import HomeShell from '~/features/home/components/HomeShell.vue'
import InfluencerProfileView from '~/features/influencer-registration/components/InfluencerProfileView.vue'
import { useInfluencerIdentity } from '~/features/influencer-registration/composables/use-influencer-identity'
import { useVerificationStore } from '~/features/verification/stores/verification.store'
import { VerificationRoutes } from '~/features/verification/verification.routes'

const { name, photo, ready, failure, reload } = useInfluencerIdentity({ details: true })
const verification = useVerificationStore()

const editTo = computed(() => (verification.verified ? VerificationRoutes.editRequests : null))
</script>

<template>
  <HomeShell role="influencer" tab="profile" :name="name" :photo="photo">
    <AppLoadGate :ready="ready" :failure="failure" @retry="reload">
      <template #skeleton>
        <AppSkeletonProfile />
      </template>
      <InfluencerProfileView :name="name" :photo="photo" :verified="verification.verified" :edit-to="editTo" />
    </AppLoadGate>
  </HomeShell>
</template>
