<template>
  <div class="x10-skeleton-card d-flex flex-column ga-3">
    <slot />
  </div>
</template>

<style scoped>
.x10-skeleton-card {
  padding: 14px;
  border: 1px solid rgb(var(--v-theme-border));
  border-radius: 20px;
  background-color: rgb(var(--v-theme-surface));
}
</style>
