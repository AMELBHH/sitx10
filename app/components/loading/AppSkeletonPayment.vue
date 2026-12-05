<template>
  <div class="x10-content d-flex flex-column ga-5 px-6 py-5" role="status" aria-busy="true" :aria-label="$t('loading')">
    <AppSkeletonBox :height="100" :radius="24" />
    <div class="d-flex flex-column ga-3">
      <AppSkeletonLine width="44%" :height="15" />
      <div v-for="row in 4" :key="row" class="x10-skeleton-payment__row d-flex align-center justify-space-between ga-3 py-3">
        <div class="d-flex flex-column ga-2 flex-grow-1">
          <AppSkeletonLine :width="row % 2 === 0 ? '34%' : '28%'" :height="10" />
          <AppSkeletonLine :width="row === 4 ? '78%' : '52%'" :height="13" />
        </div>
        <AppSkeletonBox :width="36" :height="36" :radius="12" />
      </div>
    </div>
    <div class="d-flex flex-column ga-3">
      <AppSkeletonLine width="38%" :height="15" />
      <div class="d-flex flex-wrap ga-2">
        <AppSkeletonLine :width="96" :height="32" />
        <AppSkeletonLine :width="76" :height="32" />
        <AppSkeletonLine :width="88" :height="32" />
      </div>
    </div>
    <AppSkeletonBox :height="48" :radius="16" />
    <AppSkeletonBox :height="56" :radius="16" />
  </div>
</template>

<style scoped>
.x10-skeleton-payment__row + .x10-skeleton-payment__row {
  border-top: 1px solid rgb(var(--v-theme-border));
}
</style>
