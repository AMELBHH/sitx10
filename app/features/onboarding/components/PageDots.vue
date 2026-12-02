<script setup lang="ts">
const props = defineProps<{ count: number; page: number }>()

const focus = (index: number) => Math.min(1, Math.max(0, 1 - Math.abs(props.page - index)))
</script>

<template>
  <div class="d-flex justify-center" aria-hidden="true">
    <span
      v-for="index in count"
      :key="index"
      class="x10-dot rounded-pill mx-1"
      :style="{
        width: `${8 + 22 * focus(index - 1)}px`,
        backgroundColor: `color-mix(in srgb, rgb(var(--v-theme-primary)) ${focus(index - 1) * 100}%, rgb(var(--v-theme-border-strong)))`,
      }"
    />
  </div>
</template>

<style scoped>
.x10-dot {
  height: 8px;
}
</style>
