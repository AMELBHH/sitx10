<script setup lang="ts">
import { useSnackbar } from '~/core/feedback/use-snackbar'
import LogoutButton from '~/features/auth/components/LogoutButton.vue'
import CompanyNeedsChangesBanner from '~/features/company/components/CompanyNeedsChangesBanner.vue'
import CompanyStepHeader from '~/features/company/components/CompanyStepHeader.vue'
import BusinessTypeStep from '~/features/company/components/steps/BusinessTypeStep.vue'
import CompanyBusinessStep from '~/features/company/components/steps/CompanyBusinessStep.vue'
import CompanyContactStep from '~/features/company/components/steps/CompanyContactStep.vue'
import CompanyFinishStep from '~/features/company/components/steps/CompanyFinishStep.vue'
import CompanyPersonalStep from '~/features/company/components/steps/CompanyPersonalStep.vue'
import CompanyPresenceStep from '~/features/company/components/steps/CompanyPresenceStep.vue'
import CompanyReviewStep from '~/features/company/components/steps/CompanyReviewStep.vue'
import { CompanyRoutes } from '~/features/company/company.routes'
import { useCompanyGateGuard } from '~/features/company/composables/use-company-gate-guard'
import { COMPANY_STEPS } from '~/features/company/types/company.types'
import type { CompanyStep } from '~/features/company/types/company.types'

const company = useCompanyGateGuard()
const { t } = useI18n()
const snackbar = useSnackbar()

const STEPS: Record<CompanyStep, Component> = {
  type: BusinessTypeStep,
  personal: CompanyPersonalStep,
  business: CompanyBusinessStep,
  presence: CompanyPresenceStep,
  contact: CompanyContactStep,
  finish: CompanyFinishStep,
  review: CompanyReviewStep,
}

const needsChanges = computed(() => company.profile?.status === 'needsChanges')

watch(
  () => [company.action, company.status] as const,
  () => {
    if (company.didSucceed('submit')) {
      snackbar.showSuccess(t('companySubmittedSuccess'))
      navigateTo(CompanyRoutes.advertiserHome, { replace: true })
    }
  },
)
</script>

<template>
  <div v-if="!company.loaded" class="x10-screen">
    <AppSkeletonForm :title="$t('companyTitle')" :steps="COMPANY_STEPS.length" />
  </div>
  <div v-else class="x10-wizard x10-form-motion d-flex flex-column">
    <AppTopBar :title="$t('companyTitle')">
      <template #actions>
        <LogoutButton />
      </template>
    </AppTopBar>
    <CompanyStepHeader />
    <CompanyNeedsChangesBanner v-if="needsChanges" />
    <div class="x10-wizard-step">
      <AppFastSwitcher>
        <component :is="STEPS[company.step]" :key="company.step" />
      </AppFastSwitcher>
    </div>
  </div>
</template>

<style scoped>
.x10-wizard {
  height: 100dvh;
}

.x10-wizard-step {
  flex: 1 1 auto;
  min-height: 0;
  display: grid;
}

.x10-wizard-step :deep(.x10-fast-switcher) {
  min-height: 0;
  grid-template-rows: minmax(0, 1fr);
}
</style>
