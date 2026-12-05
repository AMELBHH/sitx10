<script setup lang="ts">
import { useCompanyIdentity } from '~/features/company/composables/use-company-identity'
import { useCompanyStore } from '~/features/company/stores/company.store'
import HomeShell from '~/features/home/components/HomeShell.vue'
import PlatformAccountCard from '~/features/verification/components/PlatformAccountCard.vue'
import RegistrationFeeCard from '~/features/verification/components/RegistrationFeeCard.vue'
import { useVerificationStore } from '~/features/verification/stores/verification.store'
import { COMPANY_CONTEXT } from '~/features/verification/types/verification.types'
import { VerificationRoutes } from '~/features/verification/verification.routes'

const { name, photo, ready, failure, reload } = useCompanyIdentity({ details: true })
const company = useCompanyStore()
const verification = useVerificationStore()

const attached = computed(() =>
  company.financialAccounts.filter((account) => company.proofOf(account.id) !== null).map((account) => account.id),
)
const editTo = computed(() => (verification.verified ? VerificationRoutes.editRequests : null))
</script>

<template>
  <HomeShell role="client" tab="finance" :name="name" :photo="photo" :title="$t('homeNavFinance')">
    <AppLoadGate :ready="ready" :failure="failure" @retry="reload">
      <template #skeleton>
        <AppSkeletonFinance />
      </template>
      <PlatformAccountCard />
      <AppFinancialAccountsCard :accounts="company.financialAccounts" :attached="attached" :edit-to="editTo" />
      <RegistrationFeeCard :context="COMPANY_CONTEXT" :context-id="company.profile?.id ?? null" />
    </AppLoadGate>
  </HomeShell>
</template>
