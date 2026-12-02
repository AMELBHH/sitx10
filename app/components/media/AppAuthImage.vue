<script setup lang="ts">
import { mdiImageOutline } from '@mdi/js'
import { useMediaUrl } from '~/core/media/use-media-url'

const props = withDefaults(
  defineProps<{
    url: string | null | undefined
    width?: number
    height?: number
    cover?: boolean
    radius?: number
    cacheKey?: string
  }>(),
  { width: undefined, height: undefined, cover: true, radius: 0, cacheKey: undefined },
)

const { src, loading } = useMediaUrl(() => props.url, () => props.cacheKey)

const size = computed(() => ({
  width: props.width === undefined ? '100%' : `${props.width}px`,
  height: props.height === undefined ? '100%' : `${props.height}px`,
  borderRadius: `${props.radius}px`,
}))
</script>

<template>
  <div class="overflow-hidden flex-shrink-0" :style="size">
    <AppSkeletonBox v-if="loading" :width="width" :height="height ?? width ?? 48" :radius="radius" />
    <v-img v-else-if="src" :src="src" :cover="cover" width="100%" height="100%" />
    <slot v-else name="fallback">
      <div class="d-flex align-center justify-center bg-surface-highest w-100 fill-height">
        <v-icon :icon="mdiImageOutline" color="border-strong" />
      </div>
    </slot>
  </div>
</template>
