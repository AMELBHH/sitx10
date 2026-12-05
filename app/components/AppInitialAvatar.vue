<script setup lang="ts">
import { mdiAccountOutline } from '@mdi/js'

const props = withDefaults(defineProps<{ name: string; url?: string | null; size?: number; square?: boolean }>(), {
  url: null,
  size: 40,
  square: false,
})

const initial = computed(() => Array.from(props.name.trim())[0]?.toLocaleUpperCase() ?? '')
const ring = computed(() => (props.size >= 64 ? 3 : 2))
const radius = computed(() => (props.square ? Math.round(props.size * 0.29) : props.size / 2))

const box = computed(() => ({
  width: `${props.size}px`,
  height: `${props.size}px`,
  borderRadius: `${radius.value}px`,
  borderWidth: `${ring.value}px`,
  fontSize: `${Math.round(props.size * 0.4)}px`,
}))
</script>

<template>
  <span class="x10-avatar flex-shrink-0" :style="box" aria-hidden="true">
    <AppAuthImage v-if="url" :url="url" :radius="radius - ring" />
    <template v-else-if="initial">{{ initial }}</template>
    <v-icon v-else :icon="mdiAccountOutline" :size="Math.round(size * 0.5)" />
  </span>
</template>

<style scoped>
.x10-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  overflow: hidden;
  border-style: solid;
  border-color: rgb(var(--v-theme-gold));
  background-color: rgb(var(--v-theme-primary-container));
  color: rgb(var(--v-theme-on-primary-container));
  font-weight: 800;
  line-height: 1;
}
</style>
