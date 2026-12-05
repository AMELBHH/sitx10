<template>
  <AppSkeletonCard>
    <div class="d-flex align-center ga-3">
      <AppSkeletonBox :width="40" :height="40" :radius="12" />
      <div class="d-flex flex-column ga-2 flex-grow-1">
        <AppSkeletonLine width="48%" :height="13" />
        <AppSkeletonLine :width="84" :height="10" />
      </div>
      <AppSkeletonLine :width="72" :height="24" />
    </div>
    <div class="d-flex flex-wrap ga-2">
      <AppSkeletonBox :width="54" :height="26" :radius="8" />
      <AppSkeletonBox :width="70" :height="26" :radius="8" />
    </div>
    <div class="x10-skeleton-stepper">
      <div v-for="step in 4" :key="step" class="d-flex flex-column align-center ga-2">
        <AppSkeletonCircle :size="24" />
        <AppSkeletonLine width="70%" :height="9" />
      </div>
    </div>
    <div class="x10-skeleton-amounts">
      <div v-for="cell in 2" :key="cell" class="d-flex flex-column ga-2">
        <AppSkeletonLine width="58%" :height="10" />
        <AppSkeletonLine width="74%" :height="13" />
      </div>
    </div>
  </AppSkeletonCard>
</template>

<style scoped>
.x10-skeleton-stepper {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.x10-skeleton-amounts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  padding-top: 10px;
  border-top: 1px solid rgb(var(--v-theme-border));
}
</style>
