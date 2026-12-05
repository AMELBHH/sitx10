<script setup lang="ts">
import CompanyProfileView from '~/features/company/components/CompanyProfileView.vue'
import { useCompanyIdentity } from '~/features/company/composables/use-company-identity'
import HomeShell from '~/features/home/components/HomeShell.vue'
import { useVerificationStore } from '~/features/verification/stores/verification.store'
import { VerificationRoutes } from '~/features/verification/verification.routes'

const { name, photo, ready, failure, reload } = useCompanyIdentity()
const verification = useVerificationStore()

const editTo = computed(() => (verification.verified ? VerificationRoutes.editRequests : null))
</script>

<template>
  <HomeShell role="client" tab="profile" :name="name" :photo="photo">
    <AppLoadGate :ready="ready" :failure="failure" @retry="reload">
      <template #skeleton>
        <AppSkeletonProfile />
      </template>
      <CompanyProfileView :name="name" :photo="photo" :verified="verification.verified" :edit-to="editTo" />
    </AppLoadGate>
  </HomeShell>
</template>
