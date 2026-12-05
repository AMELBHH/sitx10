<template>
  <div class="d-flex flex-column ga-4" role="status" aria-busy="true" :aria-label="$t('loading')">
    <AppSkeletonCard class="x10-skeleton-profile__header align-center">
      <AppSkeletonCircle :size="84" />
      <AppSkeletonLine width="46%" :height="18" />
      <AppSkeletonLine width="30%" :height="11" />
      <div class="d-flex justify-center ga-2">
        <AppSkeletonLine :width="64" :height="24" />
        <AppSkeletonLine :width="88" :height="24" />
        <AppSkeletonLine :width="56" :height="24" />
      </div>
      <div class="d-flex flex-column align-center ga-2 w-100">
        <AppSkeletonLine width="90%" :height="10" />
        <AppSkeletonLine width="64%" :height="10" />
      </div>
    </AppSkeletonCard>
    <AppSkeletonCard v-for="card in 2" :key="card">
      <AppSkeletonLine width="38%" :height="14" />
      <div v-for="row in 3" :key="row" class="d-flex align-center ga-3 py-2">
        <AppSkeletonBox :width="38" :height="38" :radius="12" />
        <div class="d-flex flex-column ga-2 flex-grow-1">
          <AppSkeletonLine :width="row === 2 ? '42%' : '56%'" :height="12" />
          <AppSkeletonLine :width="row === 3 ? '30%' : '38%'" :height="10" />
        </div>
      </div>
    </AppSkeletonCard>
  </div>
</template>

<style scoped>
.x10-skeleton-profile__header {
  margin-top: 8px;
  padding: 18px 16px 16px;
  border-radius: 22px;
}
</style>
