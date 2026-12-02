<script setup lang="ts">
import { COMPANY_STEP_LABELS } from '~/features/company/company.labels'
import { useCompanyStore } from '~/features/company/stores/company.store'
import { COMPANY_STEPS } from '~/features/company/types/company.types'

const company = useCompanyStore()
const current = computed(() => COMPANY_STEPS.indexOf(company.step))

const segmentClass = (index: number) => {
  if (index <= current.value) {
    return 'x10-segment--done'
  }
  return company.canOpen(COMPANY_STEPS[index]!) ? 'x10-segment--open' : 'x10-segment--locked'
}
</script>

<template>
  <div class="px-5 pb-3">
    <div class="d-flex align-center ga-2">
      <span class="text-label-medium text-primary text-no-wrap">
        {{ $t('stepCounter', { current: current + 1, total: COMPANY_STEPS.length }) }}
      </span>
      <span class="text-title-small text-truncate">{{ $t(COMPANY_STEP_LABELS[company.step]) }}</span>
    </div>
    <div class="d-flex ga-1 mt-3">
      <button
        v-for="(step, index) in COMPANY_STEPS"
        :key="step"
        type="button"
        class="x10-segment-hit flex-grow-1 py-2"
        :aria-label="$t(COMPANY_STEP_LABELS[step])"
        :aria-current="index === current ? 'step' : undefined"
        @click="company.goTo(step)"
      >
        <span class="x10-segment d-block rounded-pill" :class="segmentClass(index)" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.x10-segment-hit {
  flex-basis: 0;
  border: 0;
  background: transparent;
  padding-inline: 0;
  cursor: pointer;
}

.x10-segment {
  height: 6px;
  transition: background-color 200ms;
}

.x10-segment--done {
  background-color: rgb(var(--v-theme-primary));
}

.x10-segment--open {
  background-color: color-mix(in srgb, rgb(var(--v-theme-primary)) 30%, transparent);
}

.x10-segment--locked {
  background-color: rgb(var(--v-theme-surface-highest));
}
</style>
