<script setup lang="ts">
import type { StepSegment } from '~/core/registration/registration.types'
import { FREELANCER_STEP_LABELS } from '~/features/freelancer-registration/freelancer.labels'
import { useFreelancerStore } from '~/features/freelancer-registration/stores/freelancer.store'
import { FREELANCER_STEPS } from '~/features/freelancer-registration/types/freelancer.types'

const freelancer = useFreelancerStore()
const { t } = useI18n()
const current = computed(() => FREELANCER_STEPS.indexOf(freelancer.step))
const allowed = computed(() => FREELANCER_STEPS.indexOf(freelancer.furthestAllowed))

const segments = computed<StepSegment[]>(() =>
  FREELANCER_STEPS.map((step, index) => ({
    key: step,
    label: t(FREELANCER_STEP_LABELS[step]),
    state: index <= current.value ? 'done' : (index <= allowed.value ? 'open' : 'locked'),
  })),
)
</script>

<template>
  <AppStepProgress
    :steps="segments"
    :current="current"
    :counter="t('stepCounter', { current: current + 1, total: FREELANCER_STEPS.length })"
    :title="t(FREELANCER_STEP_LABELS[freelancer.step])"
    @select="freelancer.goTo(FREELANCER_STEPS[$event]!)"
  />
</template>
