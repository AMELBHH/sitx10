<script setup lang="ts">
withDefaults(defineProps<{ icon: string; title: string; subtitle?: string; href?: string }>(), {
  subtitle: '',
  href: '',
})
</script>

<template>
  <component
    :is="href ? 'a' : 'div'"
    :href="href || undefined"
    :target="href ? '_blank' : undefined"
    :rel="href ? 'noopener noreferrer' : undefined"
    class="x10-link-row d-flex align-center ga-3"
  >
    <span class="x10-link-row__icon d-flex align-center justify-center flex-shrink-0">
      <v-icon :icon="icon" size="19" />
    </span>
    <div class="flex-grow-1 min-w-0">
      <p class="x10-link-row__title"><bdi dir="ltr">{{ title }}</bdi></p>
      <p v-if="subtitle" class="x10-link-row__subtitle text-truncate"><bdi>{{ subtitle }}</bdi></p>
      <slot name="meta" />
    </div>
    <slot name="trailing" />
  </component>
</template>

<style scoped>
.x10-link-row {
  padding-block: 8px;
  color: rgb(var(--v-theme-on-surface));
  text-decoration: none;
}

.x10-link-row + .x10-link-row {
  border-top: 1px solid rgb(var(--v-theme-border));
}

a.x10-link-row:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
  border-radius: 8px;
}

.x10-link-row__icon {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background-color: rgb(var(--v-theme-surface-high));
  color: rgb(var(--v-theme-on-primary-container));
}

.x10-link-row__title {
  font-size: 0.875rem;
  font-weight: 800;
}

.x10-link-row__subtitle {
  color: rgb(var(--v-theme-ink-secondary));
  font-size: 0.78125rem;
}
</style>
