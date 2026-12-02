<script setup lang="ts">
import { useTheme } from 'vuetify'
import { alignTo } from '~/features/onboarding/align'

const props = defineProps<{ page: number; loop: number }>()
const theme = useTheme()

const glow = (x: number, y: number, size: number, color: string, alpha: number) => {
  const { left, top, origin } = alignTo(x, y)
  const tint = `color-mix(in srgb, rgb(var(--v-theme-${color})) ${alpha * 100}%, transparent)`
  return {
    left,
    top,
    width: `${size}px`,
    height: `${size}px`,
    transform: origin,
    background: `radial-gradient(circle closest-side, ${tint}, transparent)`,
  }
}

const glows = computed(() => {
  const wave = Math.sin(props.loop * 2 * Math.PI)
  const dark = theme.current.value.dark
  return [
    glow(-0.9 + props.page * 0.7, -0.75 + wave * 0.06, 460, 'primary', dark ? 0.24 : 0.18),
    glow(0.95 - props.page * 0.6, 0.7 - wave * 0.06, 380, 'accent', dark ? 0.12 : 0.08),
  ]
})
</script>

<template>
  <div class="x10-bg bg-background" aria-hidden="true">
    <div v-for="(style, index) in glows" :key="index" class="x10-glow" :style="style" />
  </div>
</template>

<style scoped>
.x10-bg {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.x10-glow {
  position: absolute;
  border-radius: 50%;
}
</style>
