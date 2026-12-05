<script setup lang="ts">
import type { StepSegment } from '~/core/registration/registration.types'
import { stepDirection, stepFillDelay } from '~/core/registration/step-progress'

const props = defineProps<{ steps: readonly StepSegment[]; current: number; counter: string; title: string }>()
const emit = defineEmits<{ select: [index: number] }>()

const previous = ref(props.current)
const direction = ref<'forward' | 'back'>('forward')

watch(
  () => props.current,
  (value, old) => {
    previous.value = old
    direction.value = stepDirection(old, value)
  },
)

const delayFor = (index: number) => `${stepFillDelay(index, previous.value, props.current)}ms`
</script>

<template>
  <div class="x10-steps px-5 pb-3">
    <div class="x10-steps__heading">
      <Transition :name="`x10-steps-${direction}`" mode="out-in">
        <div :key="current" class="d-flex align-center ga-2">
          <span class="text-label-medium text-primary text-no-wrap">{{ counter }}</span>
          <span class="text-title-small text-truncate">{{ title }}</span>
        </div>
      </Transition>
    </div>
    <div class="d-flex ga-1 mt-3">
      <button
        v-for="(step, index) in steps"
        :key="step.key"
        type="button"
        class="x10-steps__hit flex-grow-1 py-2"
        :aria-label="step.label"
        :aria-current="index === current ? 'step' : undefined"
        @click="emit('select', index)"
      >
        <span
          class="x10-steps__segment d-block rounded-pill"
          :class="[`x10-steps__segment--${step.state}`, { 'x10-steps__segment--current': index === current }]"
        >
          <span class="x10-steps__fill d-block rounded-pill" :style="{ transitionDelay: delayFor(index) }" />
        </span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.x10-steps__heading {
  overflow: hidden;
}

.x10-steps__hit {
  flex-basis: 0;
  border: 0;
  background: transparent;
  padding-inline: 0;
  cursor: pointer;
}

.x10-steps__hit:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
  border-radius: 6px;
}

.x10-steps__segment {
  position: relative;
  height: 6px;
  overflow: hidden;
  background-color: rgb(var(--v-theme-surface-highest));
  transition: background-color 240ms var(--x10-ease-enter);
}

.x10-steps__segment--open,
.x10-steps__segment--done,
.x10-steps__segment--accent {
  background-color: color-mix(in srgb, rgb(var(--v-theme-primary)) 30%, transparent);
}

.x10-steps__fill {
  position: absolute;
  inset: 0;
  background-color: rgb(var(--v-theme-primary));
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 420ms var(--x10-ease-enter);
}

[dir='rtl'] .x10-steps__fill {
  transform-origin: right center;
}

.x10-steps__segment--done .x10-steps__fill,
.x10-steps__segment--accent .x10-steps__fill {
  transform: scaleX(1);
}

.x10-steps__segment--accent .x10-steps__fill {
  background-color: rgb(var(--v-theme-accent));
}

.x10-steps__segment--current .x10-steps__fill::after {
  content: '';
  position: absolute;
  inset: 0;
  background-image: linear-gradient(
    90deg,
    transparent 0%,
    rgba(var(--v-theme-gold-highlight), 0.55) 50%,
    transparent 100%
  );
  transform: translateX(-100%);
  animation: x10-steps-sheen 900ms var(--x10-ease-enter) 380ms both;
}

[dir='rtl'] .x10-steps__segment--current .x10-steps__fill::after {
  animation-name: x10-steps-sheen-rtl;
}

.x10-steps-forward-enter-active,
.x10-steps-back-enter-active {
  transition:
    opacity var(--x10-motion-fast) var(--x10-ease-enter),
    transform var(--x10-motion-fast) var(--x10-ease-enter);
}

.x10-steps-forward-leave-active,
.x10-steps-back-leave-active {
  transition:
    opacity var(--x10-motion-press) var(--x10-ease-exit),
    transform var(--x10-motion-press) var(--x10-ease-exit);
}

.x10-steps-forward-enter-from,
.x10-steps-back-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

.x10-steps-forward-leave-to,
.x10-steps-back-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}

@keyframes x10-steps-sheen {
  from {
    transform: translateX(-100%);
  }

  to {
    transform: translateX(100%);
  }
}

@keyframes x10-steps-sheen-rtl {
  from {
    transform: translateX(100%);
  }

  to {
    transform: translateX(-100%);
  }
}
</style>
