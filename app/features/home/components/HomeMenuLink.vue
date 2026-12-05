<script setup lang="ts">
import type { HomeLink } from '~/features/home/types/home.types'

defineProps<{ item: HomeLink }>()
const emit = defineEmits<{ select: [] }>()

const NuxtLink = resolveComponent('NuxtLink')
</script>

<template>
  <component
    :is="item.to === null ? 'button' : NuxtLink"
    :to="item.to ?? undefined"
    :type="item.to === null ? 'button' : undefined"
    class="x10-menu-link d-flex align-center ga-3"
    @click="emit('select')"
  >
    <v-icon :icon="item.icon" size="20" class="x10-menu-link__icon" />
    <span class="text-truncate">{{ $t(item.label) }}</span>
  </component>
</template>

<style scoped>
.x10-menu-link {
  width: 100%;
  min-height: 42px;
  padding-inline: 10px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: rgb(var(--v-theme-on-surface));
  font: inherit;
  font-size: 0.875rem;
  font-weight: 700;
  text-align: start;
  text-decoration: none;
  cursor: pointer;
  transition: background-color var(--x10-motion-fast) var(--x10-ease-enter);
}

.x10-menu-link:hover,
.x10-menu-link:focus-visible {
  background-color: rgb(var(--v-theme-surface-high));
}

.x10-menu-link:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: -2px;
}

.x10-menu-link__icon {
  color: rgb(var(--v-theme-on-primary-container));
}
</style>
