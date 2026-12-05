<template>
  <div class="d-flex flex-column ga-4" role="status" aria-busy="true" :aria-label="$t('loading')">
    <AppSkeletonCard>
      <div class="d-flex align-center justify-space-between">
        <AppSkeletonLine width="44%" :height="14" />
        <AppSkeletonLine :width="56" :height="22" />
      </div>
      <div v-for="row in 2" :key="row" class="d-flex align-center ga-3 py-2">
        <AppSkeletonBox :width="38" :height="38" :radius="12" />
        <div class="d-flex flex-column ga-2 flex-grow-1">
          <AppSkeletonLine width="40%" :height="12" />
          <AppSkeletonLine width="62%" :height="10" />
        </div>
      </div>
    </AppSkeletonCard>
    <AppSkeletonCard>
      <AppSkeletonLine width="50%" :height="14" />
      <AppSkeletonBox :height="76" :radius="16" />
      <div v-for="row in 3" :key="row" class="d-flex align-center justify-space-between">
        <AppSkeletonLine width="34%" :height="11" />
        <AppSkeletonLine width="26%" :height="11" />
      </div>
      <AppSkeletonBox :height="48" :radius="16" />
    </AppSkeletonCard>
  </div>
</template>
