<script setup lang="ts">
import { mdiClockOutline } from '@mdi/js'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import RegistrationOptionalHeader from '~/features/influencer-registration/components/RegistrationOptionalHeader.vue'
import RegistrationPortfolio from '~/features/influencer-registration/components/RegistrationPortfolio.vue'
import { AD_CONTENT_TYPES, MAX_AD_CONTENT_TYPES } from '~/features/influencer-registration/registration.catalog'
import { adContentTypeLabel } from '~/features/influencer-registration/registration.labels'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'

const props = withDefaults(defineProps<{ inWizard?: boolean }>(), { inWizard: true })

const registration = useRegistrationStore()
const { t } = useI18n()
const snackbar = useSnackbar()
const { showRegistrationFailure } = useFailureFeedback()

const optional = registration.registration?.optional

const bio = ref(optional?.bio ?? '')
const contentTypes = ref<string[]>([...(optional?.contentTypes ?? [])])
const saving = computed(() => registration.isLoadingFor('saveSection'))

const labels = {
  adContent: (id: string) => adContentTypeLabel(t, id),
}

const save = () => {
  const latest = registration.registration
  if (latest !== null) {
    registration.saveSection({ ...latest.optional, bio: bio.value, contentTypes: contentTypes.value }, props.inWizard)
  }
}

watch(
  () => [registration.action, registration.status] as const,
  () => {
    const failure = registration.failure
    if (registration.didFail('saveSection') && failure) {
      showRegistrationFailure(failure)
    }
    else if (!props.inWizard && registration.didSucceed('saveSection')) {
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
    <RegistrationOptionalHeader :title="$t('regBioOptional')" />
    <v-textarea
      v-model="bio"
      class="mt-3"
      :label="$t('regBio')"
      :placeholder="$t('bioHint')"
      rows="3"
      max-rows="5"
      auto-grow
    />
    <RegistrationOptionalHeader :title="$t('regContentTypesTitle')" />
    <p class="text-body-small mt-2 mb-0">{{ $t('chooseUpTo', { count: MAX_AD_CONTENT_TYPES }) }}</p>
    <AppUpgradeLink class="ma-0" />
    <AppRankedPicker
      v-model="contentTypes"
      class="mt-3"
      :options="AD_CONTENT_TYPES"
      :max="MAX_AD_CONTENT_TYPES"
      :label-of="labels.adContent"
    />
    <RegistrationOptionalHeader :title="$t('regPortfolioTitle')" />
    <RegistrationPortfolio />
    <div class="mt-6" />
    <template #actions>
      <AppStepActions
        v-if="inWizard"
        show-back
        show-skip
        :skip-label="$t('regSkipOptional')"
        :loading="saving"
        @back="registration.back()"
        @next="save"
        @skip="registration.next()"
      />
      <AppPrimaryButton v-else :label="$t('save')" :loading="saving" @click="save" />
    </template>
  </AppStepBody>
</template>

<style scoped>
.x10-optional-banner {
  background-color: color-mix(in srgb, rgb(var(--v-theme-accent)) 12%, transparent);
  border: 1px solid color-mix(in srgb, rgb(var(--v-theme-accent)) 40%, transparent);
}
</style>
