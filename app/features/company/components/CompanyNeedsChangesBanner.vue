<template>
  <div class="x10-banner mx-5 mt-3 pa-4 rounded-lg">
    <p class="text-body-small">{{ $t('companyNeedsChangesBanner') }}</p>
  </div>
</template>

<style scoped>
.x10-banner {
  background-color: color-mix(in srgb, rgb(var(--v-theme-warning)) 12%, transparent);
}
</style>
