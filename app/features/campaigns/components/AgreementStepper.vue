<script setup lang="ts">
import { mdiCheck } from '@mdi/js'
import { AGREEMENT_STEP_LABELS } from '~/features/campaigns/campaigns.labels'
import { AGREEMENT_STEPS } from '~/features/campaigns/types/campaigns.types'

const props = defineProps<{ current: number }>()

const { t } = useI18n()

const SEGMENT = 100 / AGREEMENT_STEPS.length
const progress = computed(() => ({
  width: `${Math.min(props.current, AGREEMENT_STEPS.length - 1) * SEGMENT}%`,
}))
const track = { insetInline: `${SEGMENT / 2}%` }
const fill = computed(() => ({ insetInlineStart: `${SEGMENT / 2}%`, ...progress.value }))

const stateOf = (index: number) => {
  if (index < props.current) {
    return 'done'
  }
  return index === props.current ? 'current' : 'next'
}
</script>

<template>
  <div class="x10-stepper">
    <span class="x10-stepper__track" :style="track" aria-hidden="true" />
    <span class="x10-stepper__fill" :style="fill" aria-hidden="true" />
    <ol class="x10-stepper__steps" :aria-label="t('campaignSteps')">
      <li
        v-for="(step, index) in AGREEMENT_STEPS"
        :key="step"
        class="x10-stepper__step d-flex flex-column align-center"
        :class="`x10-stepper__step--${stateOf(index)}`"
        :aria-current="stateOf(index) === 'current' ? 'step' : undefined"
      >
        <span class="x10-stepper__dot d-flex align-center justify-center">
          <v-icon v-if="stateOf(index) === 'done'" :icon="mdiCheck" size="14" />
          <span v-else-if="stateOf(index) === 'current'" class="x10-stepper__pin" />
        </span>
        {{ t(AGREEMENT_STEP_LABELS[step]) }}
      </li>
    </ol>
  </div>
</template>

<style scoped>
.x10-stepper {
  position: relative;
}

.x10-stepper__track,
.x10-stepper__fill {
  position: absolute;
  top: 11px;
  height: 2px;
}

.x10-stepper__track {
  background-color: rgb(var(--v-theme-border));
}

.x10-stepper__fill {
  background-color: rgb(var(--v-theme-gold));
}

.x10-stepper__steps {
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin: 0;
  padding: 0;
  list-style: none;
}

.x10-stepper__step {
  gap: 4px;
  color: rgb(var(--v-theme-ink-muted));
  font-size: 0.6875rem;
  font-weight: 700;
  text-align: center;
}

.x10-stepper__dot {
  width: 24px;
  height: 24px;
  border: 2px solid rgb(var(--v-theme-border));
  border-radius: 50%;
  background-color: rgb(var(--v-theme-surface));
}

.x10-stepper__step--done {
  color: rgb(var(--v-theme-ink-secondary));
}

.x10-stepper__step--done .x10-stepper__dot {
  border-color: rgb(var(--v-theme-primary));
  background-color: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
}

.x10-stepper__step--current {
  color: rgb(var(--v-theme-on-surface));
  font-weight: 800;
}

.x10-stepper__step--current .x10-stepper__dot {
  border-color: rgb(var(--v-theme-primary));
}

.x10-stepper__pin {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: rgb(var(--v-theme-primary));
}
</style>
