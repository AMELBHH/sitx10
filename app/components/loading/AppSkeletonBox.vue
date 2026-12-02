<script setup lang="ts">
const props = withDefaults(defineProps<{ width?: number; height: number; radius?: number }>(), {
  width: undefined,
  radius: 8,
})

const style = computed(() => ({
  width: props.width === undefined ? '100%' : `${props.width}px`,
  height: `${props.height}px`,
  borderRadius: `${props.radius}px`,
}))
</script>

<template>
  <div class="x10-skeleton flex-shrink-0" :style="style" />
</template>
