<script setup lang="ts">
import type { StepSegment } from '~/core/registration/registration.types'
import { REGISTRATION_STEP_LABELS } from '~/features/influencer-registration/registration.labels'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'
import { REGISTRATION_STEPS } from '~/features/influencer-registration/types/registration.types'

const registration = useRegistrationStore()
const { t } = useI18n()
const current = computed(() => REGISTRATION_STEPS.indexOf(registration.step))
const allowed = computed(() => REGISTRATION_STEPS.indexOf(registration.furthestAllowed))

const segments = computed<StepSegment[]>(() =>
  REGISTRATION_STEPS.map((step, index) => ({
    key: step,
    label: t(REGISTRATION_STEP_LABELS[step]),
    state: index <= current.value
      ? (step === 'optional' ? 'accent' : 'done')
      : (index <= allowed.value ? 'open' : 'locked'),
  })),
)
</script>

<template>
  <AppStepProgress
    :steps="segments"
    :current="current"
    :counter="t('stepCounter', { current: current + 1, total: REGISTRATION_STEPS.length })"
    :title="t(REGISTRATION_STEP_LABELS[registration.step])"
    @select="registration.goTo(REGISTRATION_STEPS[$event]!)"
  />
</template>
