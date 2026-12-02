<script setup lang="ts">
import { mdiDomain, mdiStorefront } from '@mdi/js'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { req } from '~/core/utils/text'
import { BUSINESS_TYPE_LABELS } from '~/features/company/company.labels'
import { useCompanyStore } from '~/features/company/stores/company.store'
import { BUSINESS_TYPES } from '~/features/company/types/company.types'
import type { BusinessType } from '~/features/company/types/company.types'

const ICONS: Readonly<Record<BusinessType, string>> = { registeredBusiness: mdiDomain, individualActivity: mdiStorefront }

const company = useCompanyStore()
const { showRegistrationFailure } = useFailureFeedback()
const selected = ref<BusinessType | null>(company.businessType)
const saving = computed(() => company.isLoadingFor('saveType'))

const choose = (type: BusinessType) => {
  if (!saving.value) {
    selected.value = type
  }
}

const next = () => {
  if (selected.value === null) {
    return
  }
  if (selected.value === company.businessType) {
    company.next()
    return
  }
  company.saveType(selected.value)
}

watch(
  () => company.status,
  (current, previous) => {
    if (current !== previous && company.didFail('saveType') && company.failure) {
      showRegistrationFailure(company.failure)
    }
  },
)
</script>

<template>
  <AppStepBody required-note>
    <h2 class="text-title-large mt-4">{{ req($t('businessTypeQuestion')) }}</h2>
    <p class="text-body-small mt-2">{{ $t('businessTypeHint') }}</p>
    <div class="d-flex flex-column ga-4 mt-6">
      <AppChoiceCard
        v-for="type in BUSINESS_TYPES"
        :key="type"
        :title="$t(BUSINESS_TYPE_LABELS[type].title)"
        :description="$t(BUSINESS_TYPE_LABELS[type].description)"
        :icon="ICONS[type]"
        color="accent"
        :selected="selected === type"
        @select="choose(type)"
      />
    </div>
    <template #actions>
      <AppStepActions :loading="saving" :next-disabled="selected === null" @next="next" />
    </template>
  </AppStepBody>
</template>
