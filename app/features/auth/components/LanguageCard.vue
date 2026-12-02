<script setup lang="ts">
import { mdiCheckCircle, mdiRadioboxBlank } from '@mdi/js'

const props = defineProps<{ flag: string; title: string; subtitle: string; selected: boolean }>()
const emit = defineEmits<{ select: [] }>()

const flagSrc = computed(() => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(props.flag)}`)
</script>

<template>
  <v-card
    rounded="xl"
    class="x10-language pa-5"
    :class="{ 'x10-language--selected': selected }"
    :aria-pressed="selected"
    @click="emit('select')"
  >
    <div class="d-flex align-center ga-4">
      <img class="x10-flag flex-shrink-0" :src="flagSrc" alt="">
      <div class="flex-grow-1">
        <p class="text-title-small" :class="{ 'text-primary': selected }">{{ title }}</p>
        <p class="text-body-small mt-1">{{ subtitle }}</p>
      </div>
      <v-fade-transition mode="out-in">
        <v-icon
          :key="String(selected)"
          :icon="selected ? mdiCheckCircle : mdiRadioboxBlank"
          :color="selected ? 'primary' : 'ink-disabled'"
          size="25"
        />
      </v-fade-transition>
    </div>
  </v-card>
</template>

<style scoped>
.x10-language {
  --v-border-color: var(--v-theme-border);
  --v-border-opacity: 1;
  transition:
    border-color 220ms,
    box-shadow 220ms;
}

.x10-language--selected {
  --v-border-color: var(--v-theme-primary);
  border-width: 1.6px;
  box-shadow: 0 0 22px 1px color-mix(in srgb, rgb(var(--v-theme-primary)) 12%, transparent);
}

.x10-flag {
  width: 36px;
  height: 24px;
  border-radius: 4px;
  object-fit: cover;
}
</style>
