<script setup lang="ts">
import { navFor } from '~/features/home/home.routes'
import {
  NAV_FLICK_DISTANCE,
  NAV_FLICK_MS,
  clampValue,
  flickTarget,
  isHorizontalDrag,
  nearestIndex,
} from '~/features/home/home.swipe'
import type { HomeRole, HomeTab } from '~/features/home/types/home.types'

const props = defineProps<{ role: HomeRole; tab: HomeTab }>()

const { t } = useI18n()
const items = computed(() => navFor(props.role))
const current = computed(() => items.value.findIndex((item) => item.tab === props.tab))
const from = useState<number | null>('x10-nav-from', () => null)

const grid = useTemplateRef('grid')
const indicator = reactive({ x: 0, y: 0, width: 0, height: 0 })
const measured = ref(false)
const animated = ref(false)
const dragging = ref(false)
const hovered = ref<number | null>(null)
const highlighted = computed(() => (dragging.value && hovered.value !== null ? hovered.value : current.value))

let gesture: { id: number; x: number; y: number; time: number } | null = null
let suppressClick = false

const icons = () => [...(grid.value?.querySelectorAll<HTMLElement>('.x10-bottom-nav__icon') ?? [])]

const centers = () => {
  const box = grid.value?.getBoundingClientRect()
  return icons().map((icon) => {
    const rect = icon.getBoundingClientRect()
    return rect.left + rect.width / 2 - (box?.left ?? 0)
  })
}

const placeAt = (index: number) => {
  const box = grid.value?.getBoundingClientRect()
  const icon = icons()[index]
  if (!box || !icon) {
    return
  }
  const rect = icon.getBoundingClientRect()
  indicator.x = rect.left - box.left
  indicator.y = rect.top - box.top
  indicator.width = rect.width
  indicator.height = rect.height
}

const indicatorStyle = computed(() => ({
  width: `${indicator.width}px`,
  height: `${indicator.height}px`,
  transform: `translate(${indicator.x}px, ${indicator.y}px)`,
}))

const onResize = () => placeAt(current.value)

onMounted(() => {
  const start = from.value !== null && from.value !== current.value ? from.value : current.value
  from.value = null
  placeAt(start)
  measured.value = true
  requestAnimationFrame(() => {
    animated.value = true
    if (start !== current.value) {
      requestAnimationFrame(() => placeAt(current.value))
    }
  })
  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => window.removeEventListener('resize', onResize))

const onPointerDown = (event: PointerEvent) => {
  if (event.button !== 0) {
    return
  }
  gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp }
}

const onPointerMove = (event: PointerEvent) => {
  if (gesture === null || gesture.id !== event.pointerId) {
    return
  }
  if (!dragging.value) {
    if (!isHorizontalDrag(event.clientX - gesture.x, event.clientY - gesture.y)) {
      return
    }
    dragging.value = true
    ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  }
  const box = grid.value?.getBoundingClientRect()
  const list = centers()
  if (!box || !list.length) {
    return
  }
  const x = clampValue(event.clientX - box.left, Math.min(...list), Math.max(...list))
  indicator.x = x - indicator.width / 2
  const index = nearestIndex(x, list)
  if (index !== hovered.value) {
    hovered.value = index
    navigator.vibrate?.(8)
  }
}

const finish = (target: number) => {
  dragging.value = false
  hovered.value = null
  placeAt(target)
  if (target !== current.value) {
    from.value = target
    navigateTo(items.value[target]!.to)
  }
}

const onPointerUp = (event: PointerEvent) => {
  if (gesture === null || gesture.id !== event.pointerId) {
    return
  }
  const start = gesture
  gesture = null
  if (!dragging.value) {
    return
  }
  suppressClick = true
  const dx = event.clientX - start.x
  const flicked = Math.abs(dx) >= NAV_FLICK_DISTANCE && event.timeStamp - start.time <= NAV_FLICK_MS
  const target = hovered.value ?? current.value
  finish(target === current.value && flicked ? flickTarget(current.value, dx, centers()) : target)
}

const onPointerCancel = () => {
  gesture = null
  if (dragging.value) {
    finish(current.value)
  }
}

const onClickCapture = (event: MouseEvent) => {
  if (suppressClick) {
    suppressClick = false
    event.preventDefault()
    event.stopPropagation()
  }
}
</script>

<template>
  <nav
    class="x10-bottom-nav"
    :class="{ 'x10-bottom-nav--measured': measured, 'x10-bottom-nav--dragging': dragging }"
    :aria-label="t('homeMainNavigation')"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerCancel"
    @click.capture="onClickCapture"
  >
    <div ref="grid" class="x10-bottom-nav__grid">
      <span
        v-if="measured"
        class="x10-bottom-nav__indicator"
        :class="{ 'x10-bottom-nav__indicator--animated': animated && !dragging }"
        :style="indicatorStyle"
        aria-hidden="true"
      />
      <NuxtLink
        v-for="(item, index) in items"
        :key="item.tab"
        :to="item.to"
        class="x10-bottom-nav__item d-flex flex-column align-center"
        :class="{ 'x10-bottom-nav__item--active': index === highlighted }"
        :aria-current="item.tab === tab ? 'page' : undefined"
        draggable="false"
        @click="from = current"
      >
        <span class="x10-bottom-nav__icon d-flex">
          <v-icon :icon="item.icon" size="22" />
        </span>
        <span class="x10-bottom-nav__label">{{ t(item.label) }}</span>
      </NuxtLink>
    </div>
  </nav>
</template>

<style scoped>
.x10-bottom-nav {
  position: sticky;
  bottom: 0;
  z-index: 2;
  border-top: 1px solid rgb(var(--v-theme-border));
  background-color: rgb(var(--v-theme-surface));
  touch-action: pan-y;
  user-select: none;
  -webkit-touch-callout: none;
}

.x10-bottom-nav__grid {
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  max-width: 640px;
  margin-inline: auto;
  padding: 8px 6px max(18px, env(safe-area-inset-bottom));
}

.x10-bottom-nav__indicator {
  position: absolute;
  top: 0;
  left: 0;
  border-radius: 999px;
  background-color: rgb(var(--v-theme-primary-container));
  pointer-events: none;
}

.x10-bottom-nav__indicator--animated {
  transition:
    transform 360ms var(--x10-ease-spring),
    width 360ms var(--x10-ease-enter);
}

.x10-bottom-nav--dragging .x10-bottom-nav__indicator {
  box-shadow: 0 0 0 4px rgba(var(--v-theme-primary), 0.12);
}

.x10-bottom-nav__item {
  position: relative;
  gap: 4px;
  padding-block: 4px;
  border-radius: 12px;
  color: rgb(var(--v-theme-ink-secondary));
  font-size: 0.71875rem;
  font-weight: 700;
  line-height: 1.3;
  text-align: center;
  text-decoration: none;
  transition: color var(--x10-motion-fast) var(--x10-ease-enter);
  -webkit-user-drag: none;
}

.x10-bottom-nav__item:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}

.x10-bottom-nav__icon {
  padding: 4px 16px;
  border-radius: 999px;
  transition:
    background-color var(--x10-motion-fast) var(--x10-ease-enter),
    transform var(--x10-motion-fast) var(--x10-ease-spring);
}

.x10-bottom-nav__item--active {
  color: rgb(var(--v-theme-on-primary-container));
  font-weight: 800;
}

.x10-bottom-nav__item--active .x10-bottom-nav__icon {
  background-color: rgb(var(--v-theme-primary-container));
}

.x10-bottom-nav--measured .x10-bottom-nav__item--active .x10-bottom-nav__icon {
  background-color: transparent;
}

.x10-bottom-nav--dragging .x10-bottom-nav__item--active .x10-bottom-nav__icon {
  transform: translateY(-2px);
}
</style>
