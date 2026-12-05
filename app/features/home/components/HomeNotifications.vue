<script setup lang="ts">
import { mdiBellOutline, mdiClose } from '@mdi/js'
import AnnouncementCards from '~/features/support/components/AnnouncementCards.vue'
import VerificationNotices from '~/features/verification/components/VerificationNotices.vue'

defineProps<{ empty: boolean }>()
const open = defineModel<boolean>({ default: false })

const { t } = useI18n()
const route = useRoute()

watch(
  () => route.fullPath,
  () => {
    open.value = false
  },
)
</script>

<template>
  <v-bottom-sheet v-model="open" scrollable>
    <v-card rounded="t-xl" border="0" :aria-label="t('homeNotifications')">
      <div class="d-flex align-center ga-2 px-5 pt-4">
        <h2 class="text-title-medium flex-grow-1 ma-0">{{ t('homeNotifications') }}</h2>
        <v-btn :icon="mdiClose" :aria-label="t('close')" variant="text" color="on-surface" height="40" @click="open = false" />
      </div>
      <v-card-text class="pa-0 pb-5">
        <AnnouncementCards />
        <VerificationNotices />
        <div v-if="empty" class="d-flex flex-column align-center text-center ga-2 px-5 py-8">
          <v-icon :icon="mdiBellOutline" size="40" color="border-strong" />
          <p class="text-body-medium text-ink-secondary ma-0">{{ t('homeNoNotifications') }}</p>
        </div>
      </v-card-text>
    </v-card>
  </v-bottom-sheet>
</template>
