<script setup lang="ts">
import { mdiAccount, mdiAccountGroup, mdiDomain } from '@mdi/js'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { req } from '~/core/utils/text'
import { PROVIDER_TYPE_LABELS } from '~/features/freelancer-registration/freelancer.labels'
import { useFreelancerStore } from '~/features/freelancer-registration/stores/freelancer.store'
import { PROVIDER_TYPES } from '~/features/freelancer-registration/types/freelancer.types'
import type { ProviderType } from '~/features/freelancer-registration/types/freelancer.types'

const ICONS: Readonly<Record<ProviderType, string>> = { individual: mdiAccount, team: mdiAccountGroup, agency: mdiDomain }

const freelancer = useFreelancerStore()
const { showRegistrationFailure } = useFailureFeedback()
const saved = freelancer.registration?.type.providerType ?? null
const selected = ref<ProviderType | null>(saved)
const saving = computed(() => freelancer.isLoadingFor('saveSection'))

const choose = (type: ProviderType) => {
  if (!saving.value) {
    selected.value = type
  }
}

const next = () => {
  if (selected.value !== null) {
    freelancer.saveSection({ kind: 'type', providerType: selected.value })
  }
}

watch(
  () => freelancer.status,
  (current, previous) => {
    if (current !== previous && freelancer.didFail('saveSection') && freelancer.failure) {
      showRegistrationFailure(freelancer.failure)
    }
  },
)
</script>

<template>
  <AppStepBody required-note>
    <h2 class="text-title-large mt-4">{{ req($t('flTypeQuestion')) }}</h2>
    <div class="d-flex flex-column ga-4 mt-6">
      <AppChoiceCard
        v-for="type in PROVIDER_TYPES"
        :key="type"
        :title="$t(PROVIDER_TYPE_LABELS[type])"
        description=""
        :icon="ICONS[type]"
        color="info"
        :selected="selected === type"
        @select="choose(type)"
      />
    </div>
    <template #actions>
      <AppStepActions :loading="saving" :next-disabled="selected === null" @next="next" />
    </template>
  </AppStepBody>
</template>
