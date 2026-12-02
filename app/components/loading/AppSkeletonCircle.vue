<script setup lang="ts">
const props = defineProps<{ size: number }>()
</script>

<template>
  <AppSkeletonBox :width="props.size" :height="props.size" :radius="props.size / 2" />
</template>
