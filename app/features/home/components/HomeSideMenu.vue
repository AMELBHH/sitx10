<script setup lang="ts">
import { mdiAccountPlusOutline, mdiCheckDecagram, mdiClose, mdiLogout } from '@mdi/js'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import HomeMenuLink from '~/features/home/components/HomeMenuLink.vue'
import { menuFor } from '~/features/home/home.menus'
import type { HomeLink, HomeRole } from '~/features/home/types/home.types'

const props = defineProps<{ role: HomeRole; name: string; photo: string | null; verified: boolean }>()
const emit = defineEmits<{ logout: [] }>()
const open = defineModel<boolean>({ default: false })

const { t } = useI18n()
const snackbar = useSnackbar()

const menu = computed(() => menuFor(props.role))

const soon = () => {
  open.value = false
  snackbar.showInfo(t('comingSoon'))
}

const select = (item: HomeLink) => {
  if (item.to === null) {
    soon()
    return
  }
  open.value = false
}

const closeOnEscape = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    open.value = false
  }
}

watch(open, (value) => {
  if (value) {
    document.addEventListener('keydown', closeOnEscape)
    return
  }
  document.removeEventListener('keydown', closeOnEscape)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', closeOnEscape)
})
</script>

<template>
  <v-navigation-drawer
    v-model="open"
    temporary
    location="start"
    width="318"
    color="background"
    class="x10-side-menu"
    :aria-label="t('homeMenu')"
  >
    <div class="x10-side-menu__body d-flex flex-column">
      <div class="x10-side-menu__head d-flex align-center ga-3">
        <AppInitialAvatar :name="name" :url="photo" :size="48" />
        <div class="flex-grow-1 min-w-0 d-flex flex-column align-start">
          <p class="x10-side-menu__name text-truncate w-100">{{ name }}</p>
          <AppStatusChip
            v-if="role === 'influencer'"
            :label="verified ? t('verified') : t('homeNotVerified')"
            :tone="verified ? 'success' : 'neutral'"
            :icon="verified ? mdiCheckDecagram : undefined"
            class="mt-1"
          />
          <button v-else-if="role === 'freelancer'" type="button" class="x10-side-menu__generate d-flex align-center ga-1 mt-1" @click="soon">
            <v-icon :icon="mdiAccountPlusOutline" size="16" />
            {{ t('tileGenerateAccounts') }}
          </button>
        </div>
        <button type="button" class="x10-side-menu__close d-flex align-center justify-center flex-shrink-0" :aria-label="t('close')" @click="open = false">
          <v-icon :icon="mdiClose" size="20" />
        </button>
      </div>

      <nav class="x10-side-menu__group d-flex flex-column" :aria-label="t('menuMine')">
        <HomeMenuLink v-for="item in menu.primary" :key="item.key" :item="item" @select="select(item)" />
      </nav>

      <p class="x10-side-menu__label">
        {{ t('menuDiscover') }} <span dir="ltr">{{ t('appName') }}</span>
      </p>
      <nav class="x10-side-menu__group d-flex flex-column" :aria-label="t('menuDiscover')">
        <HomeMenuLink v-for="item in menu.platform" :key="item.key" :item="item" @select="select(item)" />
      </nav>

      <span class="flex-grow-1" />
      <button type="button" class="x10-side-menu__logout d-flex align-center ga-3" @click="emit('logout')">
        <v-icon :icon="mdiLogout" size="20" />
        {{ t('logout') }}
      </button>
    </div>
  </v-navigation-drawer>
</template>

<style scoped>
.x10-side-menu {
  border-start-end-radius: 24px;
  border-end-end-radius: 24px;
}

.x10-side-menu__body {
  min-height: 100%;
  padding-bottom: 14px;
}

.x10-side-menu__head {
  padding: 20px 16px 14px;
  border-bottom: 1px solid rgb(var(--v-theme-border));
}

.x10-side-menu__name {
  font-size: 1rem;
  font-weight: 800;
  line-height: 1.5;
}

.x10-side-menu__generate {
  padding: 0;
  border: 0;
  background: transparent;
  color: rgb(var(--v-theme-on-primary-container));
  font: inherit;
  font-size: 0.8125rem;
  font-weight: 800;
  cursor: pointer;
}

.x10-side-menu__close {
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 12px;
  background-color: rgb(var(--v-theme-surface-high));
  color: rgb(var(--v-theme-ink-secondary));
  cursor: pointer;
}

.x10-side-menu__group {
  padding: 8px 10px 4px;
}

.x10-side-menu__label {
  margin: 6px 20px 0;
  color: rgb(var(--v-theme-on-primary-container));
  font-size: 0.8125rem;
  font-weight: 800;
}

.x10-side-menu__logout {
  margin: 12px 10px 0;
  min-height: 44px;
  padding-inline: 10px;
  border: 0;
  border-radius: 12px;
  background-color: rgb(var(--v-theme-error-container));
  color: rgb(var(--v-theme-on-error-container));
  font: inherit;
  font-size: 0.875rem;
  font-weight: 800;
  cursor: pointer;
}

.x10-side-menu__generate:focus-visible,
.x10-side-menu__close:focus-visible,
.x10-side-menu__logout:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}
</style>
