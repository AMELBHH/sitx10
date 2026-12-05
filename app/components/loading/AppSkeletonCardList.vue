<script setup lang="ts">
withDefaults(defineProps<{ count?: number; intro?: boolean; action?: boolean; form?: boolean }>(), {
  count: 4,
  intro: false,
  action: false,
  form: false,
})
</script>

<template>
  <div class="x10-content d-flex flex-column ga-4 px-5 py-5" role="status" aria-busy="true" :aria-label="$t('loading')">
    <div v-if="intro" class="d-flex flex-column ga-2">
      <AppSkeletonLine width="92%" :height="11" />
      <AppSkeletonLine width="68%" :height="11" />
    </div>
    <template v-if="form">
      <AppSkeletonBox :height="48" :radius="16" />
      <AppSkeletonBox :height="112" :radius="16" />
    </template>
    <AppSkeletonBox v-if="action || form" :height="56" :radius="16" />
    <AppSkeletonCard v-for="index in count" :key="index" class="x10-skeleton-list__item">
      <div class="d-flex align-center justify-space-between ga-3">
        <AppSkeletonLine :width="index % 2 === 0 ? '46%' : '58%'" :height="14" />
        <AppSkeletonLine :width="64" :height="22" />
      </div>
      <AppSkeletonLine :width="index % 2 === 0 ? '40%' : '32%'" :height="10" />
    </AppSkeletonCard>
  </div>
</template>

<style scoped>
.x10-skeleton-list__item {
  border-radius: 16px;
}
</style>
