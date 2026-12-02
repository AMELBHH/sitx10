<script setup lang="ts">
withDefaults(defineProps<{ width?: number; height?: number }>(), {
  width: undefined,
  height: 12,
})
</script>

<template>
  <AppSkeletonBox :width="width" :height="height" :radius="height / 2" />
</template>
