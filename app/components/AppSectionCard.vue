<script setup lang="ts">
withDefaults(defineProps<{ title?: string; strong?: boolean }>(), { title: undefined, strong: false })
</script>

<template>
  <section class="x10-section-card x10-reveal d-flex flex-column ga-3" :class="{ 'x10-section-card--strong': strong }">
    <div v-if="title || $slots.header" class="d-flex align-center ga-3">
      <slot name="header">
        <h2 class="x10-section-card__title">{{ title }}</h2>
      </slot>
    </div>
    <slot />
  </section>
</template>

<style scoped>
.x10-section-card {
  padding: 14px;
  border: 1px solid rgb(var(--v-theme-border));
  border-radius: 20px;
  background-color: rgb(var(--v-theme-surface));
}

.x10-section-card--strong {
  border-color: rgb(var(--v-theme-border-strong));
}

.x10-section-card__title {
  font-size: 1rem;
  font-weight: 800;
  line-height: 1.5;
}
</style>
