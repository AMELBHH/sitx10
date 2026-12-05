<script setup lang="ts">
withDefaults(
  defineProps<{ tone?: 'gold' | 'neutral' | 'soft' | 'outline'; shape?: 'pill' | 'square'; icon?: string; ltr?: boolean }>(),
  { tone: 'neutral', shape: 'pill', icon: undefined, ltr: false },
)
</script>

<template>
  <span class="x10-tag" :class="[`x10-tag--${tone}`, `x10-tag--${shape}`]" :dir="ltr ? 'ltr' : undefined">
    <v-icon v-if="icon" :icon="icon" size="14" />
    <slot />
  </span>
</template>

<style scoped>
.x10-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-weight: 700;
  line-height: 1.5;
}

.x10-tag--pill {
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 0.8125rem;
}

.x10-tag--square {
  padding: 2px 10px;
  border-radius: 8px;
  font-size: 0.75rem;
}

.x10-tag--gold {
  background-color: rgb(var(--v-theme-primary-container));
  color: rgb(var(--v-theme-on-primary-container));
}

.x10-tag--neutral {
  background-color: rgb(var(--v-theme-surface-high));
  color: rgb(var(--v-theme-ink-secondary));
}

.x10-tag--soft {
  background-color: rgb(var(--v-theme-surface-low));
  color: rgb(var(--v-theme-ink-secondary));
}

.x10-tag--outline {
  border: 1px solid rgb(var(--v-theme-border));
  background-color: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-ink-secondary));
}
</style>
