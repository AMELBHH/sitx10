<script setup lang="ts">
defineProps<{ lead: string; accent: string; subtitle: string }>()
</script>

<template>
  <section class="mt-1">
    <h1 class="x10-headline">
      {{ lead }} <span class="x10-headline__accent">{{ accent }}</span>
    </h1>
    <p v-if="subtitle" class="x10-headline__subtitle mt-1">{{ subtitle }}</p>
  </section>
</template>

<style scoped>
.x10-headline {
  font-size: 1.875rem;
  font-weight: 800;
  line-height: 1.35;
}

.x10-headline__accent {
  color: rgb(var(--v-theme-primary));
}

.x10-headline__subtitle {
  color: rgb(var(--v-theme-ink-secondary));
  font-size: 0.9375rem;
  font-weight: 700;
}
</style>
