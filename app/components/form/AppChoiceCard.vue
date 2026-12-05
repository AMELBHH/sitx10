<script setup lang="ts">
import { mdiCheckCircle, mdiRadioboxBlank } from '@mdi/js'

const props = withDefaults(
  defineProps<{
    title: string
    description: string
    icon: string
    color: string
    selected: boolean
    disabled?: boolean
    badge?: string
  }>(),
  { disabled: false, badge: undefined },
)
const emit = defineEmits<{ select: [] }>()

const style = computed(() => ({ '--x10-choice-color': `var(--v-theme-${props.color})` }))
</script>

<template>
  <v-card
    rounded="xxl"
    class="x10-choice pa-5"
    :class="{ 'x10-choice--selected': selected, 'x10-choice--disabled': disabled && !selected }"
    :style="style"
    :disabled="disabled"
    :aria-pressed="selected"
    @click="emit('select')"
  >
    <div class="d-flex align-center">
      <div class="x10-choice-icon d-flex align-center justify-center rounded-lg flex-shrink-0">
        <v-icon :icon="icon" :color="color" />
      </div>
      <div class="flex-grow-1 ms-4 me-3">
        <div class="d-flex align-center ga-2">
          <span class="text-title-small">{{ title }}</span>
          <span v-if="badge" class="text-label-small bg-surface-highest rounded-pill px-2">{{ badge }}</span>
        </div>
        <p class="text-body-small mt-1">{{ description }}</p>
      </div>
      <v-icon class="x10-choice-check" :icon="selected ? mdiCheckCircle : mdiRadioboxBlank" :color="selected ? color : 'ink-disabled'" />
    </div>
  </v-card>
</template>

<style scoped>
.x10-choice {
  --v-border-color: var(--v-theme-border);
  --v-border-opacity: 1;
  transition:
    background-color 220ms cubic-bezier(0.215, 0.61, 0.355, 1),
    border-color 220ms cubic-bezier(0.215, 0.61, 0.355, 1);
}

.x10-choice--selected {
  --v-border-color: var(--x10-choice-color);
  border-width: 1.5px;
  background-color: color-mix(in srgb, rgb(var(--x10-choice-color)) 8%, rgb(var(--v-theme-surface)));
}

.x10-choice--disabled {
  opacity: 0.5;
}

.x10-choice--selected .x10-choice-check {
  animation: x10-choice-pop 380ms var(--x10-ease-spring);
}

.x10-choice.v-card--disabled > :deep(*) {
  opacity: 1;
}

.x10-choice-icon {
  width: 52px;
  height: 52px;
  background-color: color-mix(in srgb, rgb(var(--x10-choice-color)) 12%, transparent);
}

@keyframes x10-choice-pop {
  0% {
    transform: scale(0.6);
  }

  60% {
    transform: scale(1.15);
  }

  100% {
    transform: scale(1);
  }
}
</style>
