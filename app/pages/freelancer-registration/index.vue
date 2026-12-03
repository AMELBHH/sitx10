<script setup lang="ts">
import { failureMessage } from '~/core/errors/failure-message'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { freelancerDestinationFor } from '~/features/freelancer-registration/freelancer.routes'
import { useFreelancerStore } from '~/features/freelancer-registration/stores/freelancer.store'

const freelancer = useFreelancerStore()
const { translate } = useFailureFeedback()

watch(
  () => freelancer.status,
  () => {
    if (freelancer.didSucceed('load')) {
      navigateTo(freelancerDestinationFor(freelancer.registration), { replace: true })
    }
  },
)

onMounted(() => {
  freelancer.reset()
  freelancer.load()
})
</script>

<template>
  <div class="x10-screen">
    <AppErrorView
      v-if="freelancer.didFail('load') && freelancer.failure"
      :message="failureMessage(translate, freelancer.failure)"
      :retry-label="$t('retry')"
      @retry="freelancer.load()"
    />
    <AppLoader v-else />
  </div>
</template>
