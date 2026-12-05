<script setup lang="ts">
import { formatDate, moneyText } from '~/core/utils/format'
import { isContractStage, stageOf } from '~/features/campaigns/campaigns.stages'
import type { AdRequestSummary } from '~/features/campaigns/types/campaigns.types'

const props = defineProps<{ ad: AdRequestSummary }>()

const { t, locale } = useI18n()

const amountLabel = computed(() => (isContractStage(stageOf(props.ad.status)) ? t('contractValue') : t('adBudget')))
const amount = computed(() => moneyText(t, props.ad.budgetAmount, props.ad.currency, locale.value) || t('campaignNotSet'))
const deadline = computed(() => formatDate(props.ad.publishDeadline, locale.value) || t('campaignNotSet'))
</script>

<template>
  <div class="x10-amounts">
    <div>
      <p class="x10-amounts__label">{{ amountLabel }}</p>
      <p class="x10-amounts__value">{{ amount }}</p>
    </div>
    <div>
      <p class="x10-amounts__label">{{ t('adDeadline') }}</p>
      <p class="x10-amounts__value">{{ deadline }}</p>
    </div>
  </div>
</template>

<style scoped>
.x10-amounts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  padding-top: 10px;
  border-top: 1px solid rgb(var(--v-theme-border));
}

.x10-amounts__label {
  color: rgb(var(--v-theme-ink-muted));
  font-size: 0.75rem;
}

.x10-amounts__value {
  font-size: 0.875rem;
  font-weight: 800;
}
</style>
