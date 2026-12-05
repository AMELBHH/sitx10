<script setup lang="ts">
import { mdiEmailCheckOutline } from '@mdi/js'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { useNotice } from '~/core/feedback/use-notice'
import LogoutButton from '~/features/auth/components/LogoutButton.vue'
import FreelancerStepHeader from '~/features/freelancer-registration/components/FreelancerStepHeader.vue'
import ExperienceStep from '~/features/freelancer-registration/components/steps/ExperienceStep.vue'
import FreelancerContactStep from '~/features/freelancer-registration/components/steps/FreelancerContactStep.vue'
import FreelancerFinancialStep from '~/features/freelancer-registration/components/steps/FreelancerFinancialStep.vue'
import FreelancerPersonalStep from '~/features/freelancer-registration/components/steps/FreelancerPersonalStep.vue'
import FreelancerReviewStep from '~/features/freelancer-registration/components/steps/FreelancerReviewStep.vue'
import ProviderTypeStep from '~/features/freelancer-registration/components/steps/ProviderTypeStep.vue'
import ScopeStep from '~/features/freelancer-registration/components/steps/ScopeStep.vue'
import SpecialtiesStep from '~/features/freelancer-registration/components/steps/SpecialtiesStep.vue'
import { useFreelancerGateGuard } from '~/features/freelancer-registration/composables/use-freelancer-gate-guard'
import { freelancerDestinationFor } from '~/features/freelancer-registration/freelancer.routes'
import { FREELANCER_STEPS } from '~/features/freelancer-registration/types/freelancer.types'
import type { FreelancerStep } from '~/features/freelancer-registration/types/freelancer.types'

const freelancer = useFreelancerGateGuard()
const { showRegistrationFailure } = useFailureFeedback()
const notice = useNotice()
const { t } = useI18n()

const STEPS: Record<FreelancerStep, Component> = {
  type: ProviderTypeStep,
  personal: FreelancerPersonalStep,
  specialties: SpecialtiesStep,
  experience: ExperienceStep,
  scope: ScopeStep,
  contact: FreelancerContactStep,
  financial: FreelancerFinancialStep,
  review: FreelancerReviewStep,
}

watch(
  () => [freelancer.action, freelancer.status] as const,
  async () => {
    if (freelancer.didSucceed('submit')) {
      await navigateTo(freelancerDestinationFor(freelancer.registration), { replace: true })
      notice.show({
        icon: mdiEmailCheckOutline,
        color: 'success',
        title: t('statusSubmittedTitle'),
        body: t('regSubmittedMessage'),
        close: t('close'),
      })
      return
    }
    if (freelancer.status === 'failure' && freelancer.failure && freelancer.action === 'deletePortfolio') {
      showRegistrationFailure(freelancer.failure)
    }
  },
)
</script>

<template>
  <div v-if="!freelancer.loaded" class="x10-screen">
    <AppSkeletonForm :title="$t('flRegistrationTitle')" :steps="FREELANCER_STEPS.length" />
  </div>
  <div v-else class="x10-wizard x10-form-motion d-flex flex-column">
    <AppTopBar :title="$t('flRegistrationTitle')">
      <template #actions>
        <LogoutButton />
      </template>
    </AppTopBar>
    <FreelancerStepHeader />
    <div class="x10-wizard-step">
      <AppFastSwitcher>
        <component :is="STEPS[freelancer.step]" :key="freelancer.step" />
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
