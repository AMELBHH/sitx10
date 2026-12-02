<script setup lang="ts">
import { mdiFileUploadOutline } from '@mdi/js'
import { PLATFORM_ICONS, platformLabel } from '~/core/registration/registration.labels'
import type { SocialPlatform } from '~/core/registration/registration.types'
import { AUDIENCE_DOCUMENT_EXTENSIONS } from '~/features/influencer-registration/registration.catalog'

const props = defineProps<{ platform: keyof typeof AUDIENCE_DOCUMENT_EXTENSIONS }>()
const open = defineModel<boolean>({ required: true })
const emit = defineEmits<{ pick: [] }>()

const STEPS: Readonly<Record<string, string>> = {
  facebook: 'audDocFacebookSteps',
  instagram: 'audDocInstagramSteps',
  tiktok: 'audDocTiktokSteps',
}

const formats = computed(() =>
  [...new Set(AUDIENCE_DOCUMENT_EXTENSIONS[props.platform].map((extension) => (extension === 'jpeg' ? 'JPG' : extension.toUpperCase())))].join(' · '),
)
const icon = computed(() => PLATFORM_ICONS[props.platform as SocialPlatform])

const pick = () => {
  open.value = false
  emit('pick')
}
</script>

<template>
  <v-bottom-sheet v-model="open" scrollable>
    <v-card rounded="t-xxl" :border="false">
      <div class="x10-drag-handle mx-auto my-3 flex-shrink-0" />
      <v-card-text class="px-6 pt-0 pb-6">
        <div class="d-flex align-center ga-3">
          <v-icon :icon="icon" color="primary" />
          <p class="text-title-medium ma-0">{{ platformLabel($t, platform as SocialPlatform) }}</p>
        </div>
        <p class="text-body-small mt-4 mb-0">{{ $t('audDocProAccount') }}</p>
        <div class="x10-guide-steps text-body-medium pa-4 mt-4 rounded-lg">{{ $t(STEPS[platform]!) }}</div>
        <p class="text-label-medium text-primary mt-4 mb-0">{{ $t('audDocFormats', { formats }) }}</p>
        <div class="mt-6">
          <AppPrimaryButton :label="$t('audDocPick')" :icon="mdiFileUploadOutline" @click="pick" />
        </div>
      </v-card-text>
    </v-card>
  </v-bottom-sheet>
</template>

<style scoped>
.x10-guide-steps {
  white-space: pre-line;
  background-color: rgb(var(--v-theme-surface-high));
}
</style>
