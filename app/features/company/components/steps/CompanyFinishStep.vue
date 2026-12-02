<script setup lang="ts">
import { mdiPlus } from '@mdi/js'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { req } from '~/core/utils/text'
import CompanyLicenses from '~/features/company/components/CompanyLicenses.vue'
import { useCompanyStore } from '~/features/company/stores/company.store'

const company = useCompanyStore()
const { showRegistrationFailure } = useFailureFeedback()

const showErrors = ref(false)
const sheet = ref(false)

const next = () => {
  if (!company.financialComplete) {
    showErrors.value = true
    return
  }
  company.next()
}

watch(
  () => [company.action, company.status] as const,
  () => {
    const failure = company.failure
    if (company.status !== 'failure' || !failure) {
      return
    }
    const accountUpload = company.action === 'uploadDocument' && typeof company.target === 'number'
    if (accountUpload || company.action === 'deleteFinancial' || company.action === 'deleteDocument') {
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
        v-for="account in company.financialAccounts"
        :key="account.id"
        :account="account"
        :has-proof="company.proofOf(account.id) !== null"
        :busy="company.isLoadingFor('deleteFinancial', account.id) || company.isLoadingFor('uploadDocument', account.id)"
        :disabled="company.isLoading"
        @delete="company.deleteFinancialAccount(account.id)"
      />
    </div>
    <p v-if="showErrors && !company.financialComplete" class="text-body-small text-error">{{ $t('finEmpty') }}</p>
    <div>
      <v-btn
        variant="text"
        color="primary"
        height="40"
        class="text-label-medium font-weight-bold mt-2"
        :prepend-icon="mdiPlus"
        :disabled="company.isLoading"
        @click="sheet = true"
      >
        {{ $t('regAddInstitution') }}
      </v-btn>
    </div>
    <template v-if="company.registered">
      <AppSectionTitle :title="$t('companyLicensesTitle')" :subtitle="$t('companyLicensesHint')" />
      <CompanyLicenses />
    </template>
    <AppFormSheet v-model="sheet">
      <AppFinancialAccountForm v-if="sheet" :source="company" @done="sheet = false" />
    </AppFormSheet>
    <template #actions>
      <AppStepActions show-back :next-label="$t('next')" @back="company.back()" @next="next" />
    </template>
  </AppStepBody>
</template>
