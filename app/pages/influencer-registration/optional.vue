<script setup lang="ts">
import { failureMessage } from '~/core/errors/failure-message'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import RegistrationOptionalEditor from '~/features/influencer-registration/components/RegistrationOptionalEditor.vue'
import { canEditOptional } from '~/features/influencer-registration/registration.access'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'

const registration = useRegistrationStore()
const { translate } = useFailureFeedback()

const editable = computed(() => registration.registration !== null && canEditOptional(registration.registration))

onMounted(() => {
  if (!registration.loaded) {
    registration.load()
  }
})
</script>

<template>
  <div class="x10-optional-page x10-form-motion d-flex flex-column">
    <AppTopBar :title="$t('regStepOptional')" />
    <div class="x10-optional-body">
      <template v-if="!registration.loaded">
        <AppErrorView
          v-if="registration.didFail('load') && registration.failure"
          :message="failureMessage(translate, registration.failure)"
          :retry-label="$t('retry')"
          @retry="registration.load()"
        />
        <AppSkeletonForm v-else :fields="3" textarea />
      </template>
      <div v-else-if="!editable" class="d-flex align-center justify-center fill-height pa-6">
        <p class="text-body-large text-center">{{ $t('errorConflict') }}</p>
      </div>
      <RegistrationOptionalEditor v-else />
    </div>
  </div>
</template>

<style scoped>
.x10-optional-page {
  height: 100dvh;
}

.x10-optional-body {
  flex: 1 1 auto;
  min-height: 0;
  display: grid;
  grid-template-rows: minmax(0, 1fr);
}
</style>
