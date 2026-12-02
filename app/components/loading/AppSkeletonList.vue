<script setup lang="ts">
withDefaults(defineProps<{ itemCount?: number }>(), { itemCount: 6 })
</script>

<template>
  <div class="d-flex flex-column ga-3 pa-4" aria-busy="true">
    <template v-for="index in itemCount" :key="index">
      <slot name="item">
        <AppSkeletonListTile />
      </slot>
    </template>
  </div>
</template>
