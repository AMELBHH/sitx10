<script setup lang="ts">
import { mdiEmailCheckOutline } from '@mdi/js'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { useNotice } from '~/core/feedback/use-notice'
import LogoutButton from '~/features/auth/components/LogoutButton.vue'
import RegistrationStepHeader from '~/features/influencer-registration/components/RegistrationStepHeader.vue'
import AccountsStep from '~/features/influencer-registration/components/steps/AccountsStep.vue'
import ContactStep from '~/features/influencer-registration/components/steps/ContactStep.vue'
import FinancialStep from '~/features/influencer-registration/components/steps/FinancialStep.vue'
import OptionalStep from '~/features/influencer-registration/components/steps/OptionalStep.vue'
import PersonalStep from '~/features/influencer-registration/components/steps/PersonalStep.vue'
import ProfileStep from '~/features/influencer-registration/components/steps/ProfileStep.vue'
import ReviewStep from '~/features/influencer-registration/components/steps/ReviewStep.vue'
import { useRegistrationGateGuard } from '~/features/influencer-registration/composables/use-registration-gate-guard'
import { registrationDestinationFor } from '~/features/influencer-registration/registration.routes'
import { REGISTRATION_STEPS } from '~/features/influencer-registration/types/registration.types'
import type { RegistrationAction, RegistrationStep } from '~/features/influencer-registration/types/registration.types'

const SNACKBAR_ACTIONS: readonly RegistrationAction[] = ['deletePortfolio', 'uploadPhoto', 'deletePhoto']

const registration = useRegistrationGateGuard()
const { showRegistrationFailure } = useFailureFeedback()
const notice = useNotice()
const { t } = useI18n()

const STEPS: Record<RegistrationStep, Component> = {
  personal: PersonalStep,
  profile: ProfileStep,
  contact: ContactStep,
  accounts: AccountsStep,
  optional: OptionalStep,
  financial: FinancialStep,
  review: ReviewStep,
}

watch(
  () => [registration.action, registration.status] as const,
  async () => {
    const failure = registration.failure
    if (registration.didSucceed('submit')) {
      await navigateTo(registrationDestinationFor(registration.registration), { replace: true })
      notice.show({
        icon: mdiEmailCheckOutline,
        color: 'success',
        title: t('statusSubmittedTitle'),
        body: t('regSubmittedMessage'),
        close: t('close'),
      })
      return
    }
    if (
      registration.status === 'failure'
      && failure
      && registration.action !== null
      && SNACKBAR_ACTIONS.includes(registration.action)
    ) {
      showRegistrationFailure(failure)
    }
  },
)
</script>

<template>
  <div v-if="!registration.loaded" class="x10-screen">
    <AppSkeletonForm :title="$t('registrationTitle')" :steps="REGISTRATION_STEPS.length" />
  </div>
  <div v-else class="x10-wizard x10-form-motion d-flex flex-column">
    <AppTopBar :title="$t('registrationTitle')">
      <template #actions>
        <LogoutButton />
      </template>
    </AppTopBar>
    <RegistrationStepHeader />
    <div class="x10-wizard-step">
      <AppFastSwitcher>
        <component :is="STEPS[registration.step]" :key="registration.step" />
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
