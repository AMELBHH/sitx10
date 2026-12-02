<script setup lang="ts">
import { mdiWeatherNight, mdiWhiteBalanceSunny } from '@mdi/js'
import { useThemeMode } from '~/core/theme/use-theme-mode'

const { t } = useI18n()
const { isDark, toggle } = useThemeMode()
</script>

<template>
  <v-tooltip :text="isDark ? t('themeLight') : t('themeDark')" location="bottom">
    <template #activator="{ props }">
      <v-btn
        v-bind="props"
        :aria-label="isDark ? t('themeLight') : t('themeDark')"
        variant="text"
        color="on-surface"
        height="40"
        icon
        @click="toggle"
      >
        <v-fade-transition mode="out-in">
          <v-icon :key="String(isDark)" :icon="isDark ? mdiWhiteBalanceSunny : mdiWeatherNight" />
        </v-fade-transition>
      </v-btn>
    </template>
  </v-tooltip>
</template>
