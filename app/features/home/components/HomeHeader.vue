<script setup lang="ts">
import { mdiBellOutline, mdiCheck, mdiChevronDown, mdiWeb } from '@mdi/js'
import { useAppLocale } from '~/core/localization/use-app-locale'
import { LANGUAGES } from '~/features/auth/languages'

const props = defineProps<{ name: string; photo: string | null; noticeCount: number }>()
const emit = defineEmits<{ menu: []; notifications: [] }>()

const { t } = useI18n()
const appLocale = useAppLocale()

const currentLanguage = computed(() => LANGUAGES.find((item) => item.code === appLocale.current.value)?.name ?? '')
const badge = computed(() => (props.noticeCount > 99 ? '99+' : String(props.noticeCount)))
const bellLabel = computed(() =>
  props.noticeCount > 0 ? t('homeNotificationsCount', { count: props.noticeCount }) : t('homeNotifications'),
)
</script>

<template>
  <header class="x10-home-header d-flex align-center ga-2">
    <button type="button" class="x10-home-header__menu d-flex align-center" :aria-label="t('homeMenu')" @click="emit('menu')">
      <AppInitialAvatar :name="name" :url="photo" :size="40" />
      <v-icon :icon="mdiChevronDown" size="16" />
    </button>
    <span class="x10-home-header__brand" dir="ltr">{{ t('appName') }}</span>
    <span class="flex-grow-1" />
    <v-menu location="bottom end">
      <template #activator="{ props: activator }">
        <button v-bind="activator" type="button" class="x10-home-header__button x10-home-header__language d-flex align-center ga-1" :aria-label="t('language')">
          <v-icon :icon="mdiWeb" size="18" />
          {{ currentLanguage }}
        </button>
      </template>
      <v-list density="comfortable" min-width="180" rounded="lg">
        <v-list-item
          v-for="language in LANGUAGES"
          :key="language.code"
          :title="language.name"
          :active="language.code === appLocale.current.value"
          color="primary"
          @click="appLocale.change(language.code)"
        >
          <template v-if="language.code === appLocale.current.value" #append>
            <v-icon :icon="mdiCheck" size="18" />
          </template>
        </v-list-item>
      </v-list>
    </v-menu>
    <button type="button" class="x10-home-header__button x10-home-header__bell d-flex align-center justify-center" :aria-label="bellLabel" @click="emit('notifications')">
      <v-icon :icon="mdiBellOutline" size="20" />
      <span v-if="noticeCount > 0" class="x10-home-header__badge d-flex align-center justify-center">{{ badge }}</span>
    </button>
  </header>
</template>

<style scoped>
.x10-home-header {
  padding: 14px 16px 8px;
}

.x10-home-header__menu {
  gap: 2px;
  padding: 0;
  border: 0;
  background: transparent;
  color: rgb(var(--v-theme-ink-muted));
  cursor: pointer;
}

.x10-home-header__brand {
  color: rgb(var(--v-theme-primary));
  font-size: 1.3125rem;
  font-weight: 800;
  letter-spacing: 0.5px;
}

.x10-home-header__button {
  height: 40px;
  border: 1px solid rgb(var(--v-theme-border));
  border-radius: 12px;
  background-color: rgb(var(--v-theme-surface));
  font: inherit;
  cursor: pointer;
}

.x10-home-header__language {
  padding-inline: 10px;
  color: rgb(var(--v-theme-ink-secondary));
  font-size: 0.8125rem;
  font-weight: 700;
}

.x10-home-header__bell {
  position: relative;
  width: 40px;
  color: rgb(var(--v-theme-on-surface));
}

.x10-home-header__badge {
  position: absolute;
  top: -5px;
  inset-inline-end: -5px;
  min-width: 18px;
  height: 18px;
  padding-inline: 5px;
  border-radius: 999px;
  background-color: rgb(var(--v-theme-error));
  color: rgb(var(--v-theme-on-error));
  font-size: 0.6875rem;
  font-weight: 800;
  line-height: 1;
}

.x10-home-header__menu:focus-visible,
.x10-home-header__button:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}
</style>
