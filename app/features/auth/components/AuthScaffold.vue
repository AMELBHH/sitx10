<script setup lang="ts">
withDefaults(defineProps<{ withAppBar?: boolean }>(), { withAppBar: true })
</script>

<template>
  <div class="x10-screen">
    <AppTopBar v-if="withAppBar" />
    <div class="flex-grow-1 d-flex align-center justify-center overflow-y-auto">
      <div class="x10-auth-body w-100 px-6 py-5">
        <slot />
      </div>
    </div>
    <div v-if="$slots.bottom" class="pa-5">
      <slot name="bottom" />
    </div>
  </div>
</template>

<style scoped>
.x10-auth-body {
  max-width: 480px;
}
</style>
