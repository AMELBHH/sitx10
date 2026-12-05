<script setup lang="ts">
import { navFor } from '~/features/home/home.routes'
import type { HomeRole, HomeTab } from '~/features/home/types/home.types'

const props = defineProps<{ role: HomeRole; tab: HomeTab }>()

const { t } = useI18n()
const items = computed(() => navFor(props.role))
</script>

<template>
  <nav class="x10-bottom-nav" :aria-label="t('homeMainNavigation')">
    <div class="x10-bottom-nav__grid">
      <NuxtLink
        v-for="item in items"
        :key="item.tab"
        :to="item.to"
        class="x10-bottom-nav__item d-flex flex-column align-center"
        :class="{ 'x10-bottom-nav__item--active': item.tab === tab }"
        :aria-current="item.tab === tab ? 'page' : undefined"
      >
        <span class="x10-bottom-nav__icon d-flex">
          <v-icon :icon="item.icon" size="22" />
        </span>
        <span class="x10-bottom-nav__label">{{ t(item.label) }}</span>
      </NuxtLink>
    </div>
  </nav>
</template>

<style scoped>
.x10-bottom-nav {
  position: sticky;
  bottom: 0;
  z-index: 2;
  border-top: 1px solid rgb(var(--v-theme-border));
  background-color: rgb(var(--v-theme-surface));
}

.x10-bottom-nav__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  max-width: 640px;
  margin-inline: auto;
  padding: 8px 6px max(18px, env(safe-area-inset-bottom));
}

.x10-bottom-nav__item {
  gap: 4px;
  padding-block: 4px;
  border-radius: 12px;
  color: rgb(var(--v-theme-ink-secondary));
  font-size: 0.71875rem;
  font-weight: 700;
  line-height: 1.3;
  text-align: center;
  text-decoration: none;
}

.x10-bottom-nav__item:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}

.x10-bottom-nav__icon {
  padding: 4px 16px;
  border-radius: 999px;
  transition: background-color var(--x10-motion-fast) var(--x10-ease-enter);
}

.x10-bottom-nav__item--active {
  color: rgb(var(--v-theme-on-primary-container));
  font-weight: 800;
}

.x10-bottom-nav__item--active .x10-bottom-nav__icon {
  background-color: rgb(var(--v-theme-primary-container));
}
</style>
