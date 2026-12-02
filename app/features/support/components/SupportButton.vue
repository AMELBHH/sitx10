<script setup lang="ts">
import { mdiMessageQuestionOutline } from '@mdi/js'
import { SupportRoutes } from '~/features/support/support.routes'

const { t } = useI18n()
</script>

<template>
  <v-tooltip :text="t('supportTitle')" location="bottom">
    <template #activator="{ props }">
      <v-btn
        v-bind="props"
        :to="SupportRoutes.inquiries"
        :icon="mdiMessageQuestionOutline"
        :aria-label="t('supportTitle')"
        variant="text"
        color="on-surface"
        height="40"
      />
    </template>
  </v-tooltip>
</template>
