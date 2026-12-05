<script setup lang="ts">
import { mdiAccountOutline } from '@mdi/js'
import AgreementStepper from '~/features/campaigns/components/AgreementStepper.vue'
import CampaignAmounts from '~/features/campaigns/components/CampaignAmounts.vue'
import CampaignTags from '~/features/campaigns/components/CampaignTags.vue'
import { STAGE_LABELS, STAGE_TONES } from '~/features/campaigns/campaigns.labels'
import { agreementStepIndex, stageOf } from '~/features/campaigns/campaigns.stages'
import type { AdRequestSummary } from '~/features/campaigns/types/campaigns.types'

const props = defineProps<{ ad: AdRequestSummary }>()

const { t } = useI18n()

const stage = computed(() => stageOf(props.ad.status))
</script>

<template>
  <article class="x10-agreement x10-reveal d-flex flex-column ga-3">
    <div class="d-flex align-center ga-3">
      <span class="x10-agreement__avatar d-flex align-center justify-center flex-shrink-0">
        <v-icon :icon="mdiAccountOutline" size="20" />
      </span>
      <div class="flex-grow-1 min-w-0">
        <p class="x10-agreement__name text-truncate">{{ ad.partnerName || t('campaignUnknownInfluencer') }}</p>
        <p class="x10-agreement__code"><bdi dir="ltr">{{ ad.code }}</bdi></p>
      </div>
      <AppStatusChip v-if="stage" :label="t(STAGE_LABELS[stage])" :tone="STAGE_TONES[stage]" />
    </div>
    <CampaignTags :ad="ad" />
    <AgreementStepper :current="agreementStepIndex(stage)" />
    <CampaignAmounts :ad="ad" />
  </article>
</template>

<style scoped>
.x10-agreement {
  padding: 14px;
  border: 1px solid rgb(var(--v-theme-border));
  border-radius: 20px;
  background-color: rgb(var(--v-theme-surface));
}

.x10-agreement__avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: rgb(var(--v-theme-primary-container));
  color: rgb(var(--v-theme-on-primary-container));
}

.x10-agreement__name {
  font-size: 0.9375rem;
  font-weight: 800;
}

.x10-agreement__code {
  color: rgb(var(--v-theme-ink-muted));
  font-size: 0.75rem;
}
</style>
