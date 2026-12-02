<script setup lang="ts">
import { mdiBullhornOutline, mdiClose } from '@mdi/js'
import { useSupportStore } from '~/features/support/stores/support.store'

const support = useSupportStore()
const { t } = useI18n()
</script>

<template>
  <div v-if="support.visibleAnnouncements.length" class="d-flex flex-column ga-3 px-5 pt-4">
    <article
      v-for="item in support.visibleAnnouncements"
      :key="item.id"
      class="x10-announcement d-flex ga-3 pa-4 rounded-lg"
    >
      <v-icon :icon="mdiBullhornOutline" color="primary" size="22" class="flex-shrink-0" />
      <div class="flex-grow-1 min-w-0">
        <h2 class="text-title-small">{{ item.title }}</h2>
        <p class="text-body-medium mt-1 x10-pre-line">{{ item.body }}</p>
      </div>
      <v-btn
        :icon="mdiClose"
        :aria-label="t('announcementDismiss')"
        variant="text"
        size="small"
        density="comfortable"
        class="flex-shrink-0 mt-n2 me-n2"
        @click="support.dismissAnnouncement(item.id)"
      />
    </article>
  </div>
</template>

<style scoped>
.x10-announcement {
  border: 1px solid rgb(var(--v-theme-primary));
  background-color: rgba(var(--v-theme-primary), 0.06);
}

.x10-pre-line {
  white-space: pre-line;
}
</style>
