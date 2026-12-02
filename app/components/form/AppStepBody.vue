<script setup lang="ts">
withDefaults(defineProps<{ requiredNote?: boolean }>(), { requiredNote: false })
</script>

<template>
  <div class="d-flex flex-column fill-height">
    <div class="flex-grow-1 overflow-y-auto px-6 py-5">
      <div class="x10-content mx-auto d-flex flex-column">
        <slot />
        <AppRequiredFieldsNote v-if="requiredNote" />
      </div>
    </div>
    <div class="px-5 pt-2 pb-4">
      <div class="x10-content mx-auto">
        <slot name="actions" />
      </div>
    </div>
  </div>
</template>
