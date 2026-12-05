<template>
  <div class="x10-content d-flex flex-column ga-4 px-5 py-5" role="status" aria-busy="true" :aria-label="$t('loading')">
    <div class="d-flex align-center justify-space-between">
      <AppSkeletonLine :width="96" :height="11" />
      <AppSkeletonLine :width="64" :height="22" />
    </div>
    <div
      v-for="index in 3"
      :key="index"
      class="x10-skeleton-thread__bubble d-flex flex-column ga-2 pa-3"
      :class="index % 2 === 0 ? 'x10-skeleton-thread__bubble--staff' : 'x10-skeleton-thread__bubble--mine'"
    >
      <AppSkeletonLine :width="72" :height="11" />
      <AppSkeletonLine width="92%" :height="11" />
      <AppSkeletonLine :width="index === 2 ? '48%' : '70%'" :height="11" />
      <AppSkeletonLine :width="84" :height="9" />
    </div>
    <AppSkeletonBox :height="104" :radius="16" />
    <AppSkeletonBox :height="56" :radius="16" />
  </div>
</template>

<style scoped>
.x10-skeleton-thread__bubble {
  width: 82%;
  border: 1px solid rgb(var(--v-theme-border));
  border-radius: 16px;
}

.x10-skeleton-thread__bubble--mine {
  align-self: flex-start;
}

.x10-skeleton-thread__bubble--staff {
  align-self: flex-end;
}
</style>
