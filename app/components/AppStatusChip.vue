<script setup lang="ts">
import type { ChipTone } from '~/core/theme/tones'

withDefaults(defineProps<{ label: string; tone?: ChipTone; icon?: string }>(), { tone: 'neutral', icon: undefined })
</script>

<template>
  <span class="x10-status-chip" :class="`x10-status-chip--${tone}`">
    <v-icon v-if="icon" :icon="icon" size="14" />
    {{ label }}
  </span>
</template>

<style scoped>
.x10-status-chip {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 4px;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 800;
  line-height: 1.5;
  white-space: nowrap;
}

.x10-status-chip--gold {
  background-color: rgb(var(--v-theme-primary-container));
  color: rgb(var(--v-theme-on-primary-container));
}

.x10-status-chip--neutral {
  background-color: rgb(var(--v-theme-surface-high));
  color: rgb(var(--v-theme-ink-secondary));
}

.x10-status-chip--info {
  background-color: rgba(var(--v-theme-info), 0.12);
  color: color-mix(in srgb, rgb(var(--v-theme-info)) 70%, rgb(var(--v-theme-on-surface)));
}

.x10-status-chip--success {
  background-color: rgba(var(--v-theme-success), 0.12);
  color: color-mix(in srgb, rgb(var(--v-theme-success)) 70%, rgb(var(--v-theme-on-surface)));
}

.x10-status-chip--error {
  background-color: rgb(var(--v-theme-error-container));
  color: rgb(var(--v-theme-on-error-container));
}
</style>
