<script setup lang="ts">
withDefaults(defineProps<{ title?: string }>(), { title: undefined })
</script>

<template>
  <div class="d-flex flex-column flex-grow-1" role="status" aria-busy="true" :aria-label="$t('loading')">
    <AppTopBar v-if="title" :title="title" />
    <div class="px-6 py-5 x10-content mx-auto d-flex flex-column align-center">
      <AppSkeletonCircle class="mt-8" :size="96" />
      <AppSkeletonLine class="mt-6" width="62%" :height="22" />
      <div class="d-flex flex-column align-center ga-2 mt-4 w-100">
        <AppSkeletonLine width="88%" :height="12" />
        <AppSkeletonLine width="70%" :height="12" />
      </div>
      <div class="d-flex flex-column ga-3 mt-8 w-100">
        <AppSkeletonBox v-for="index in 3" :key="index" :height="56" :radius="16" />
      </div>
    </div>
  </div>
</template>
