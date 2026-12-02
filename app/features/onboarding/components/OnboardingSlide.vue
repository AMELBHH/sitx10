<script setup lang="ts">
import { useLocale } from 'vuetify'

const props = defineProps<{ index: number; delta: number; title: string; body: string }>()
const { isRtl } = useLocale()

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

const distance = computed(() => clamp01(Math.abs(props.delta)))
const shift = computed(() => props.delta * (isRtl.value ? -1 : 1))

const illustrationStyle = computed(() => ({
  transform: `translateX(${shift.value * 110}px) scale(${1 - distance.value * 0.18})`,
  opacity: clamp01(1 - distance.value * 0.85),
}))

const textStyle = computed(() => ({
  transform: `translate(${shift.value * 50}px, ${distance.value * 28}px)`,
  opacity: clamp01(1 - distance.value * 1.6),
}))
</script>

<template>
  <div class="d-flex flex-column fill-height px-6">
    <div class="flex-grow-1 x10-illustration" :style="illustrationStyle">
      <slot />
    </div>
    <div class="text-center mt-6" :style="textStyle">
      <p class="text-label-large text-primary x10-number">0{{ index + 1 }}</p>
      <h2 class="text-headline-small mt-3 x10-title">{{ title }}</h2>
      <p class="text-body-large text-ink-secondary mt-3">{{ body }}</p>
    </div>
  </div>
</template>

<style scoped>
.x10-illustration {
  min-height: 0;
  position: relative;
}

.x10-number {
  letter-spacing: 4px;
}

.x10-title {
  line-height: 1.35;
}
</style>
