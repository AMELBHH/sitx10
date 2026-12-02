<script setup lang="ts">
import { mdiPlus } from '@mdi/js'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { req } from '~/core/utils/text'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'

const registration = useRegistrationStore()
const { showRegistrationFailure } = useFailureFeedback()

const showErrors = ref(false)
const sheet = ref(false)

const next = () => {
  if (!registration.financialComplete) {
    showErrors.value = true
    return
  }
  registration.next()
}

watch(
  () => [registration.action, registration.status] as const,
  () => {
    const failure = registration.failure
    if (registration.status !== 'failure' || !failure) {
      return
    }
    if (registration.action === 'deleteFinancial' || registration.action === 'uploadDocument') {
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
        v-for="account in registration.financialAccounts"
        :key="account.id"
        :account="account"
        :has-proof="registration.proofOf(account.id) !== null"
        :busy="registration.isLoadingFor('deleteFinancial', account.id) || registration.isLoadingFor('uploadDocument', account.id)"
        :disabled="registration.isLoading"
        @delete="registration.deleteFinancialAccount(account.id)"
      />
    </div>
    <p v-if="showErrors && !registration.financialComplete" class="text-body-small text-error">{{ $t('finEmpty') }}</p>
    <div>
      <v-btn
        variant="text"
        color="primary"
        height="40"
        class="text-label-medium font-weight-bold mt-2"
        :prepend-icon="mdiPlus"
        :disabled="registration.isLoading"
        @click="sheet = true"
      >
        {{ $t('regAddInstitution') }}
      </v-btn>
    </div>
    <div class="mt-6" />
    <AppFormSheet v-model="sheet">
      <AppFinancialAccountForm v-if="sheet" :source="registration" @done="sheet = false" />
    </AppFormSheet>
    <template #actions>
      <AppStepActions show-back :next-label="$t('next')" @back="registration.back()" @next="next" />
    </template>
  </AppStepBody>
</template>
