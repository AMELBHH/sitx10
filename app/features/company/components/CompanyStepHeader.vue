<script setup lang="ts">
import type { StepSegment } from '~/core/registration/registration.types'
import { COMPANY_STEP_LABELS } from '~/features/company/company.labels'
import { useCompanyStore } from '~/features/company/stores/company.store'
import { COMPANY_STEPS } from '~/features/company/types/company.types'

const company = useCompanyStore()
const { t } = useI18n()
const current = computed(() => COMPANY_STEPS.indexOf(company.step))

const segments = computed<StepSegment[]>(() =>
  COMPANY_STEPS.map((step, index) => ({
    key: step,
    label: t(COMPANY_STEP_LABELS[step]),
    state: index <= current.value ? 'done' : (company.canOpen(step) ? 'open' : 'locked'),
  })),
)
</script>

<template>
  <AppStepProgress
    :steps="segments"
    :current="current"
    :counter="t('stepCounter', { current: current + 1, total: COMPANY_STEPS.length })"
    :title="t(COMPANY_STEP_LABELS[company.step])"
    @select="company.goTo(COMPANY_STEPS[$event]!)"
  />
</template>
