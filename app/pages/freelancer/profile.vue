<script setup lang="ts">
import FreelancerProfileView from '~/features/freelancer-registration/components/FreelancerProfileView.vue'
import { useFreelancerIdentity } from '~/features/freelancer-registration/composables/use-freelancer-identity'
import HomeShell from '~/features/home/components/HomeShell.vue'
import { useVerificationStore } from '~/features/verification/stores/verification.store'
import { VerificationRoutes } from '~/features/verification/verification.routes'

const { name, photo, ready, failure, reload } = useFreelancerIdentity()
const verification = useVerificationStore()

const editTo = computed(() => (verification.verified ? VerificationRoutes.editRequests : null))
</script>

<template>
  <HomeShell role="freelancer" tab="profile" :name="name" :photo="photo">
    <AppLoadGate :ready="ready" :failure="failure" @retry="reload">
      <template #skeleton>
        <AppSkeletonProfile />
      </template>
      <FreelancerProfileView :name="name" :photo="photo" :verified="verification.verified" :edit-to="editTo" />
    </AppLoadGate>
  </HomeShell>
</template>
