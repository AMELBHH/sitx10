<script setup lang="ts">
import { mdiClockOutline } from '@mdi/js'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import RegistrationOptionalFields from '~/features/influencer-registration/components/RegistrationOptionalFields.vue'
import { withOptionalFields } from '~/features/influencer-registration/registration.access'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'

const registration = useRegistrationStore()
const { t } = useI18n()
const snackbar = useSnackbar()
const { showRegistrationFailure } = useFailureFeedback()

const optional = registration.registration?.optional
const bio = ref(optional?.bio ?? '')
const contentTypes = ref<string[]>([...(optional?.contentTypes ?? [])])
const saving = computed(() => registration.isLoadingFor('saveSection'))

const save = () => {
  const current = registration.registration
  if (current !== null) {
    registration.saveSection(withOptionalFields(current, bio.value, contentTypes.value), false)
  }
}

watch(
  () => [registration.action, registration.status] as const,
  () => {
    const failure = registration.failure
    if (registration.didFail('saveSection') && failure) {
      showRegistrationFailure(failure)
    }
    else if (registration.didSucceed('saveSection')) {
      snackbar.showInfo(t('regSaved'))
    }
  },
)
</script>

<template>
  <AppStepBody>
    <div class="x10-optional-banner d-flex align-center ga-3 pa-4 rounded-lg">
      <v-icon :icon="mdiClockOutline" color="accent" />
      <p class="text-body-small ma-0">{{ $t('regOptionalHint') }}</p>
    </div>
    <RegistrationOptionalFields v-model:bio="bio" v-model:content-types="contentTypes" />
    <div class="mt-6" />
    <template #actions>
      <AppPrimaryButton :label="$t('save')" :loading="saving" @click="save" />
    </template>
  </AppStepBody>
</template>

<style scoped>
.x10-optional-banner {
  background-color: color-mix(in srgb, rgb(var(--v-theme-accent)) 12%, transparent);
  border: 1px solid color-mix(in srgb, rgb(var(--v-theme-accent)) 40%, transparent);
}
</style>
