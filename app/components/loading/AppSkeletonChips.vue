<script setup lang="ts">
const CHIP_WIDTHS = [88, 112, 74, 128, 96, 82, 118, 70, 104] as const
</script>

<template>
  <div class="d-flex flex-column ga-3 my-2" role="status" aria-busy="true" :aria-label="$t('loading')">
    <AppSkeletonLine width="52%" :height="16" />
    <AppSkeletonLine width="36%" :height="11" />
    <div class="d-flex flex-wrap ga-2 mt-1">
      <AppSkeletonLine v-for="(width, index) in CHIP_WIDTHS" :key="index" :width="width" :height="36" />
    </div>
  </div>
</template>
