<script setup lang="ts">
defineProps<{ title: string }>()
</script>

<template>
  <div class="d-flex align-center ga-3 pt-8">
    <span class="x10-optional-bar rounded-pill flex-shrink-0" />
    <p class="text-title-medium ma-0">{{ title }}</p>
  </div>
</template>

<style scoped>
.x10-optional-bar {
  width: 4px;
  height: 22px;
  background-color: rgb(var(--v-theme-accent));
}
</style>
