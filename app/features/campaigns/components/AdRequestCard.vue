<script setup lang="ts">
import { mdiClockOutline, mdiStorefrontOutline } from '@mdi/js'
import CampaignAmounts from '~/features/campaigns/components/CampaignAmounts.vue'
import CampaignTags from '~/features/campaigns/components/CampaignTags.vue'
import { STAGE_LABELS, STAGE_TONES, WAITING_LABELS } from '~/features/campaigns/campaigns.labels'
import { stageOf, waitingFor } from '~/features/campaigns/campaigns.stages'
import type { AdRequestSummary } from '~/features/campaigns/types/campaigns.types'

const props = defineProps<{ ad: AdRequestSummary }>()

const { t } = useI18n()

const stage = computed(() => stageOf(props.ad.status))
const waiting = computed(() => waitingFor(props.ad.status))
</script>

<template>
  <article class="x10-ad-card x10-reveal d-flex flex-column ga-3" :class="{ 'x10-ad-card--new': stage === 'new' }">
    <div class="d-flex align-center ga-3">
      <span class="x10-ad-card__icon d-flex align-center justify-center flex-shrink-0">
        <v-icon :icon="mdiStorefrontOutline" size="20" />
      </span>
      <div class="flex-grow-1 min-w-0">
        <p class="x10-ad-card__name text-truncate">{{ ad.partnerName || t('campaignUnknownAdvertiser') }}</p>
        <p class="x10-ad-card__code"><bdi dir="ltr">{{ ad.code }}</bdi></p>
      </div>
      <AppStatusChip v-if="stage" :label="t(STAGE_LABELS[stage])" :tone="STAGE_TONES[stage]" />
    </div>
    <CampaignTags :ad="ad" details />
    <CampaignAmounts :ad="ad" />
    <p v-if="waiting" class="x10-ad-card__note d-flex align-center ga-2">
      <v-icon :icon="mdiClockOutline" size="16" />
      {{ t(WAITING_LABELS[waiting]) }}
    </p>
  </article>
</template>

<style scoped>
.x10-ad-card {
  padding: 14px;
  border: 1px solid rgb(var(--v-theme-border));
  border-radius: 20px;
  background-color: rgb(var(--v-theme-surface));
}

.x10-ad-card--new {
  border-color: rgb(var(--v-theme-border-strong));
}

.x10-ad-card__icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background-color: rgb(var(--v-theme-surface-high));
  color: rgb(var(--v-theme-on-primary-container));
}

.x10-ad-card__name {
  font-size: 0.9375rem;
  font-weight: 800;
}

.x10-ad-card__code {
  color: rgb(var(--v-theme-ink-muted));
  font-size: 0.75rem;
}

.x10-ad-card__note {
  color: rgb(var(--v-theme-ink-secondary));
  font-size: 0.78125rem;
  font-weight: 700;
}
</style>
