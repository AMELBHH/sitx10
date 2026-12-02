<script setup lang="ts">
defineProps<{ icon: string; text: string }>()
</script>

<template>
  <div class="d-flex align-center ga-3 pa-5 rounded-lg border">
    <v-icon :icon="icon" color="ink-muted" />
    <span class="text-body-small flex-grow-1">{{ text }}</span>
  </div>
</template>
