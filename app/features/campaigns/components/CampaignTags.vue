<script setup lang="ts">
import { mdiMapMarkerOutline } from '@mdi/js'
import { platformLabel } from '~/core/registration/registration.labels'
import { ENTRY_MODE_LABELS, FORMAT_LABELS } from '~/features/campaigns/campaigns.labels'
import type { AdRequestSummary } from '~/features/campaigns/types/campaigns.types'

withDefaults(defineProps<{ ad: AdRequestSummary; details?: boolean }>(), { details: false })

const { t } = useI18n()
</script>

<template>
  <div class="d-flex flex-wrap ga-2">
    <AppTag v-for="format in ad.formats" :key="format" tone="soft" shape="square">{{ t(FORMAT_LABELS[format]) }}</AppTag>
    <AppTag v-for="platform in ad.platforms" :key="platform" tone="soft" shape="square" ltr>
      {{ platformLabel(t, platform) }}
    </AppTag>
    <template v-if="details">
      <AppTag v-if="ad.entryMode" tone="soft" shape="square">{{ t(ENTRY_MODE_LABELS[ad.entryMode]) }}</AppTag>
      <AppTag v-if="ad.needsPlatformServices" tone="soft" shape="square">{{ t('adWithPlatformServices') }}</AppTag>
      <AppTag v-if="ad.requiresTravel" tone="gold" shape="square" :icon="mdiMapMarkerOutline">{{ t('adTravel') }}</AppTag>
    </template>
  </div>
</template>
