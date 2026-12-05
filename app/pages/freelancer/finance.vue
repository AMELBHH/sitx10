<script setup lang="ts">
import { useFreelancerIdentity } from '~/features/freelancer-registration/composables/use-freelancer-identity'
import { useFreelancerStore } from '~/features/freelancer-registration/stores/freelancer.store'
import HomeShell from '~/features/home/components/HomeShell.vue'
import PlatformAccountCard from '~/features/verification/components/PlatformAccountCard.vue'
import { useVerificationStore } from '~/features/verification/stores/verification.store'
import { VerificationRoutes } from '~/features/verification/verification.routes'

const { name, photo, ready, failure, reload } = useFreelancerIdentity({ details: true })
const freelancer = useFreelancerStore()
const verification = useVerificationStore()

const attached = computed(() =>
  freelancer.financialAccounts.filter((account) => freelancer.proofOf(account.id) !== null).map((account) => account.id),
)
const editTo = computed(() => (verification.verified ? VerificationRoutes.editRequests : null))
</script>

<template>
  <HomeShell role="freelancer" tab="finance" :name="name" :photo="photo" :title="$t('homeNavFinance')">
    <AppLoadGate :ready="ready" :failure="failure" @retry="reload">
      <template #skeleton>
        <AppSkeletonFinance />
      </template>
      <PlatformAccountCard />
      <AppFinancialAccountsCard :accounts="freelancer.financialAccounts" :attached="attached" :edit-to="editTo" />
    </AppLoadGate>
  </HomeShell>
</template>
