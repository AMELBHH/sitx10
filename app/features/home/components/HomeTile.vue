<script setup lang="ts">
import { mdiChevronLeft, mdiChevronRight } from '@mdi/js'
import { useLocale } from 'vuetify'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import type { HomeTile } from '~/features/home/types/home.types'

const props = defineProps<{ tile: HomeTile }>()

const { t } = useI18n()
const { isRtl } = useLocale()
const snackbar = useSnackbar()
const NuxtLink = resolveComponent('NuxtLink')

const chevron = computed(() => (isRtl.value ? mdiChevronLeft : mdiChevronRight))

const open = () => {
  if (props.tile.to === null) {
    snackbar.showInfo(t('comingSoon'))
  }
}
</script>

<template>
  <component
    :is="tile.to === null ? 'button' : NuxtLink"
    :to="tile.to ?? undefined"
    :type="tile.to === null ? 'button' : undefined"
    class="x10-tile x10-press x10-reveal d-flex align-center ga-3"
    :class="[`x10-tile--${tile.tone}`, { 'bg-gold-gradient': tile.tone === 'gold' }]"
    @click="open"
  >
    <span class="x10-tile__icon d-flex align-center justify-center flex-shrink-0">
      <v-icon :icon="tile.icon" size="20" />
    </span>
    <span class="x10-tile__label flex-grow-1">{{ t(tile.label) }}</span>
    <span v-if="tile.count !== null" class="x10-tile__count">{{ tile.count }}</span>
    <v-icon v-else :icon="chevron" size="20" class="x10-tile__chevron" />
  </component>
</template>

<style scoped>
.x10-tile {
  width: 100%;
  min-height: 64px;
  padding: 10px 14px;
  border: 1px solid rgb(var(--v-theme-border));
  border-radius: 20px;
  background-color: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  font: inherit;
  text-align: start;
  text-decoration: none;
  cursor: pointer;
}

.x10-tile:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}

.x10-tile__icon {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  background-color: rgb(var(--v-theme-primary-container));
  color: rgb(var(--v-theme-on-primary-container));
}

.x10-tile__label {
  min-width: 0;
  font-size: 0.875rem;
  font-weight: 700;
  line-height: 1.45;
}

.x10-tile__count {
  font-size: 1.5rem;
  font-weight: 800;
  line-height: 1;
}

.x10-tile__chevron {
  color: rgb(var(--v-theme-ink-muted));
}

.x10-tile--gold {
  border-color: transparent;
  color: rgb(var(--v-theme-on-gold));
}

.x10-tile--gold .x10-tile__icon {
  background-color: rgba(var(--v-theme-gold-highlight), 0.45);
  color: rgb(var(--v-theme-on-gold));
}

.x10-tile--gold .x10-tile__label {
  font-weight: 800;
}

.x10-tile--gold .x10-tile__chevron {
  color: rgb(var(--v-theme-on-gold));
}

.x10-tile--alert .x10-tile__icon {
  background-color: rgb(var(--v-theme-error-container));
  color: rgb(var(--v-theme-on-error-container));
}

.x10-tile--shortcut {
  border-color: transparent;
  background-color: rgb(var(--v-theme-surface-high));
}

.x10-tile--shortcut .x10-tile__icon {
  background-color: rgb(var(--v-theme-surface));
}
</style>
