<script setup lang="ts">
import { mdiPlus } from '@mdi/js'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { req } from '~/core/utils/text'
import { useFreelancerStore } from '~/features/freelancer-registration/stores/freelancer.store'

const freelancer = useFreelancerStore()
const { showRegistrationFailure } = useFailureFeedback()

const showErrors = ref(false)
const sheet = ref(false)

const next = () => {
  if (!freelancer.financialComplete) {
    showErrors.value = true
    return
  }
  freelancer.next()
}

watch(
  () => [freelancer.action, freelancer.status] as const,
  () => {
    const failure = freelancer.failure
    if (freelancer.status !== 'failure' || !failure) {
      return
    }
    if (freelancer.action === 'deleteFinancial' || freelancer.action === 'uploadDocument') {
      showRegistrationFailure(failure)
    }
  },
)
</script>

<template>
  <AppStepBody required-note>
    <AppSectionTitle :title="req($t('regFinancialTitle'))" :subtitle="$t('finAddHint')" />
    <div class="d-flex flex-column ga-3">
      <AppFinancialAccountCard
        v-for="account in freelancer.financialAccounts"
        :key="account.id"
        :account="account"
        :has-proof="freelancer.proofOf(account.id) !== null"
        :busy="freelancer.isLoadingFor('deleteFinancial', account.id) || freelancer.isLoadingFor('uploadDocument', account.id)"
        :disabled="freelancer.isLoading"
        @delete="freelancer.deleteFinancialAccount(account.id)"
      />
    </div>
    <p v-if="showErrors && !freelancer.financialComplete" class="text-body-small text-error">{{ $t('finEmpty') }}</p>
    <div>
      <v-btn
        variant="text"
        color="primary"
        height="40"
        class="text-label-medium font-weight-bold mt-2"
        :prepend-icon="mdiPlus"
        :disabled="freelancer.isLoading"
        @click="sheet = true"
      >
        {{ $t('regAddInstitution') }}
      </v-btn>
    </div>
    <div class="mt-6" />
    <AppFormSheet v-model="sheet">
      <AppFinancialAccountForm v-if="sheet" :source="freelancer" @done="sheet = false" />
    </AppFormSheet>
    <template #actions>
      <AppStepActions show-back :next-label="$t('next')" @back="freelancer.back()" @next="next" />
    </template>
  </AppStepBody>
</template>
