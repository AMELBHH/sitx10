<script setup lang="ts">
import { failureMessage } from '~/core/errors/failure-message'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { registrationDestinationFor } from '~/features/influencer-registration/registration.routes'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'
import { REGISTRATION_STEPS } from '~/features/influencer-registration/types/registration.types'

const registration = useRegistrationStore()
const { translate } = useFailureFeedback()

watch(
  () => registration.status,
  () => {
    if (registration.didSucceed('load')) {
      navigateTo(registrationDestinationFor(registration.registration), { replace: true })
    }
  },
)

onMounted(() => {
  registration.reset()
  registration.load()
})
</script>

<template>
  <div class="x10-screen">
    <AppErrorView
      v-if="registration.didFail('load') && registration.failure"
      :message="failureMessage(translate, registration.failure)"
      :retry-label="$t('retry')"
      @retry="registration.load()"
    />
    <AppSkeletonForm v-else :title="$t('registrationTitle')" :steps="REGISTRATION_STEPS.length" />
  </div>
</template>
