<script setup lang="ts">
import HomeShell from '~/features/home/components/HomeShell.vue'
import { useInfluencerIdentity } from '~/features/influencer-registration/composables/use-influencer-identity'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'
import RegistrationFeeCard from '~/features/verification/components/RegistrationFeeCard.vue'
import { useVerificationStore } from '~/features/verification/stores/verification.store'
import { INFLUENCER_CONTEXT } from '~/features/verification/types/verification.types'
import { VerificationRoutes } from '~/features/verification/verification.routes'

const { name, photo, ready, failure, reload } = useInfluencerIdentity({ details: true })
const registration = useRegistrationStore()
const verification = useVerificationStore()

const attached = computed(() =>
  registration.financialAccounts.filter((account) => registration.proofOf(account.id) !== null).map((account) => account.id),
)
const editTo = computed(() => (verification.verified ? VerificationRoutes.editRequests : null))
</script>

<template>
  <HomeShell role="influencer" tab="finance" :name="name" :photo="photo" :title="$t('homeNavFinance')">
    <AppLoadGate :ready="ready" :failure="failure" @retry="reload">
      <template #skeleton>
        <AppSkeletonFinance />
      </template>
      <AppFinancialAccountsCard :accounts="registration.financialAccounts" :attached="attached" :edit-to="editTo" />
      <RegistrationFeeCard :context="INFLUENCER_CONTEXT" :context-id="registration.registration?.id ?? null" />
    </AppLoadGate>
  </HomeShell>
</template>
