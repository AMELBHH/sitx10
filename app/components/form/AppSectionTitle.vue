<script setup lang="ts">
withDefaults(defineProps<{ title: string; subtitle?: string }>(), { subtitle: undefined })
</script>

<template>
  <div class="d-flex align-center pt-5 pb-3">
    <div class="flex-grow-1">
      <p class="text-title-small">{{ title }}</p>
      <p v-if="subtitle" class="text-body-small mt-1">{{ subtitle }}</p>
    </div>
    <slot name="trailing" />
  </div>
</template>
