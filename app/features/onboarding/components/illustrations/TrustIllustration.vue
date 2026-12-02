<script setup lang="ts">
import { mdiCreation, mdiShieldCheck, mdiStorefront } from '@mdi/js'
import { useLocale, useTheme } from 'vuetify'
import { useElementSize } from '~/features/onboarding/composables/use-element-size'

type Point = { readonly x: number; readonly y: number }

const SAMPLES = 120

const props = defineProps<{ loop: number; focus: number }>()
const { isRtl } = useLocale()
const theme = useTheme()
const root = useTemplateRef('root')
const canvas = useTemplateRef('canvas')
const { width, height } = useElementSize(root)

const s = computed(() => Math.min(width.value, height.value))
const at = (x: number, y: number): Point => ({ x: (isRtl.value ? 1 - x : x) * s.value, y: y * s.value })
const points = computed(() => ({ start: at(0.15, 0.62), mid: at(0.5, 0.42), end: at(0.85, 0.62) }))
const node = computed(() => s.value * 0.2)
const core = computed(() => s.value * 0.3)
const wave = computed(() => (props.loop * 2) % 1)

const quad = (a: Point, c: Point, b: Point, t: number): Point => ({
  x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * c.x + t ** 2 * b.x,
  y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * c.y + t ** 2 * b.y,
})

const path = computed(() => {
  const { start, mid, end } = points.value
  const lift = s.value * 0.16
  const c1 = { x: (start.x + mid.x) / 2, y: Math.min(start.y, mid.y) - lift * 0.4 }
  const c2 = { x: (mid.x + end.x) / 2, y: Math.min(mid.y, end.y) - lift * 0.4 }
  const samples = [
    ...Array.from({ length: SAMPLES + 1 }, (_, i) => quad(start, c1, mid, i / SAMPLES)),
    ...Array.from({ length: SAMPLES }, (_, i) => quad(mid, c2, end, (i + 1) / SAMPLES)),
  ]
  const lengths = samples.reduce<number[]>((acc, point, i) => {
    const previous = samples[i - 1]
    acc.push(previous ? acc[i - 1]! + Math.hypot(point.x - previous.x, point.y - previous.y) : 0)
    return acc
  }, [])
  return { samples, lengths, total: lengths.at(-1) ?? 0 }
})

const pointAt = (distance: number): Point => {
  const { samples, lengths } = path.value
  const i = Math.max(1, lengths.findIndex((length) => length >= distance))
  const a = samples[i - 1]!
  const b = samples[i] ?? a
  const span = lengths[i]! - lengths[i - 1]! || 1
  const t = (distance - lengths[i - 1]!) / span
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
}

const stroke = (context: CanvasRenderingContext2D, from: number, to: number) => {
  const { samples, lengths } = path.value
  context.beginPath()
  const first = pointAt(Math.max(0, from))
  context.moveTo(first.x, first.y)
  samples.forEach((point, i) => {
    if (lengths[i]! > from && lengths[i]! < to) {
      context.lineTo(point.x, point.y)
    }
  })
  const last = pointAt(to)
  context.lineTo(last.x, last.y)
  context.stroke()
}

const color = (name: string, alpha = 1) => {
  const value = String(theme.current.value.colors[name] ?? '#000000')
  const hex = value.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16))
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

const draw = () => {
  const element = canvas.value
  const size = s.value
  const context = element?.getContext('2d')
  if (!element || !context || size === 0) {
    return
  }
  const ratio = window.devicePixelRatio || 1
  if (element.width !== Math.round(size * ratio)) {
    element.width = Math.round(size * ratio)
    element.height = Math.round(size * ratio)
  }
  context.setTransform(ratio, 0, 0, ratio, 0, 0)
  context.clearRect(0, 0, size, size)
  context.lineCap = 'round'

  const visible = path.value.total * Math.min(1, Math.max(0, props.focus))
  context.strokeStyle = color('border-strong')
  context.lineWidth = 2
  stroke(context, 0, visible)

  for (const phase of [0, 0.5]) {
    const position = ((props.loop * 1.5 + phase) % 1) * visible
    context.strokeStyle = color('primary')
    context.lineWidth = 3
    stroke(context, Math.max(0, position - 46), position)
    const dot = pointAt(position)
    context.save()
    context.filter = 'blur(6px)'
    context.fillStyle = color('primary', 0.35)
    context.beginPath()
    context.arc(dot.x, dot.y, 9, 0, 2 * Math.PI)
    context.fill()
    context.restore()
    context.fillStyle = color('primary')
    context.beginPath()
    context.arc(dot.x, dot.y, 4.5, 0, 2 * Math.PI)
    context.fill()
  }
}

watchEffect(draw)

const place = (center: Point) => ({
  left: `${center.x - node.value * 0.9}px`,
  top: `${center.y - node.value / 2}px`,
  width: `${node.value * 1.8}px`,
  transform: `translateY(${(1 - props.focus) * 30}px)`,
  opacity: Math.min(1, Math.max(0, 0.3 + 0.7 * props.focus)),
})

const nodes = computed(() => [
  { key: 'brand', icon: mdiStorefront, label: 'onboardingBrand', style: place(points.value.start) },
  { key: 'creator', icon: mdiCreation, label: 'onboardingCreator', style: place(points.value.end) },
])
</script>

<template>
  <div ref="root" class="x10-fill d-flex align-center justify-center" aria-hidden="true">
    <div class="position-relative" :style="{ width: `${s}px`, height: `${s}px` }">
      <canvas ref="canvas" class="x10-canvas" :style="{ width: `${s}px`, height: `${s}px` }" />
      <div v-for="item in nodes" :key="item.key" class="position-absolute d-flex flex-column align-center" :style="item.style">
        <div
          class="x10-node rounded-circle bg-surface d-flex align-center justify-center"
          :style="{ width: `${node}px`, height: `${node}px` }"
        >
          <v-icon :icon="item.icon" color="primary" :size="node * 0.45" />
        </div>
        <span class="text-label-medium text-ink-secondary text-truncate mt-1 x10-node-label">{{ $t(item.label) }}</span>
      </div>
      <div
        class="position-absolute"
        :style="{
          left: `${points.mid.x - core / 2}px`,
          top: `${points.mid.y - core / 2}px`,
          width: `${core}px`,
          height: `${core}px`,
        }"
      >
        <div
          class="x10-wave rounded-circle"
          :style="{
            transform: `scale(${1 + wave * 0.7})`,
            borderColor: `color-mix(in srgb, rgb(var(--v-theme-primary)) ${(1 - wave) * 60}%, transparent)`,
          }"
        />
        <div
          class="x10-core rounded-circle bg-gold-gradient d-flex align-center justify-center"
          :style="{ transform: `scale(${0.7 + 0.3 * focus})`, boxShadow: `0 0 ${s * 0.12}px var(--x10-glow)` }"
        >
          <v-icon :icon="mdiShieldCheck" color="on-gold" :size="core * 0.45" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.x10-fill {
  position: absolute;
  inset: 0;
}

.x10-canvas {
  position: absolute;
  inset: 0;
}

.x10-node {
  border: 1px solid color-mix(in srgb, rgb(var(--v-theme-primary)) 40%, transparent);
  box-shadow: 0 6px 16px rgb(0 0 0 / 12%);
}

.x10-node-label {
  max-width: 100%;
}

.x10-wave,
.x10-core {
  position: absolute;
  inset: 0;
}

.x10-wave {
  border: 2px solid;
}

.x10-core {
  --x10-glow: color-mix(in srgb, rgb(var(--v-theme-primary)) 45%, transparent);
}
</style>
