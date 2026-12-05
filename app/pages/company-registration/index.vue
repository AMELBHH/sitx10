<script setup lang="ts">
import { failureMessage } from '~/core/errors/failure-message'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { companyDestinationFor } from '~/features/company/company.routes'
import { useCompanyStore } from '~/features/company/stores/company.store'
import { COMPANY_STEPS } from '~/features/company/types/company.types'

const company = useCompanyStore()
const { translate } = useFailureFeedback()

watch(
  () => company.status,
  () => {
    if (company.didSucceed('load')) {
      navigateTo(companyDestinationFor(company.profile), { replace: true })
    }
  },
)

onMounted(() => {
  company.reset()
  company.load()
})
</script>

<template>
  <div class="x10-screen">
    <AppErrorView
      v-if="company.didFail('load') && company.failure"
      :message="failureMessage(translate, company.failure)"
      :retry-label="$t('retry')"
      @retry="company.load()"
    />
    <AppSkeletonForm v-else :title="$t('companyTitle')" :steps="COMPANY_STEPS.length" />
  </div>
</template>
