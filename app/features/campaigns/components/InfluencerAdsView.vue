<script setup lang="ts">
import { mdiBullhornOutline } from '@mdi/js'
import { failureMessage } from '~/core/errors/failure-message'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import AdRequestCard from '~/features/campaigns/components/AdRequestCard.vue'
import AdRequestCardSkeleton from '~/features/campaigns/components/AdRequestCardSkeleton.vue'
import CampaignFilterChips from '~/features/campaigns/components/CampaignFilterChips.vue'
import { FILTER_LABELS } from '~/features/campaigns/campaigns.labels'
import { filterAds } from '~/features/campaigns/campaigns.stages'
import { useCampaignQuery } from '~/features/campaigns/composables/use-campaign-query'
import { useCampaignsStore } from '~/features/campaigns/stores/campaigns.store'
import { AD_FILTERS } from '~/features/campaigns/types/campaigns.types'
import type { AdFilter, FilterOption } from '~/features/campaigns/types/campaigns.types'

const campaigns = useCampaignsStore()
const { t } = useI18n()
const { translate } = useFailureFeedback()
const { filter, query } = useCampaignQuery(AD_FILTERS, 'all')

const COUNTED: readonly AdFilter[] = ['new', 'negotiating']

const options = computed((): FilterOption<AdFilter>[] =>
  AD_FILTERS.map((value) => ({
    value,
    label: t(FILTER_LABELS[value]),
    count: value !== 'all' && COUNTED.includes(value) && campaigns.adsLoaded ? campaigns.adCounts[value] : null,
    highlight: value === 'new',
  })),
)

const items = computed(() => filterAds(campaigns.ads, filter.value, query.value))
const failed = computed(() => campaigns.action === 'loadAds' && campaigns.status === 'failure' && !campaigns.adsLoaded)
const loading = computed(() => !campaigns.adsLoaded && !failed.value)
const emptyTitle = computed(() => (query.value.trim() === '' ? t('campaignNoAds') : t('campaignNoResults')))

onMounted(() => {
  campaigns.loadAds()
})
</script>

<template>
  <AppSearchField v-model="query" :label="t('campaignSearchAdsLabel')" :placeholder="t('campaignSearchAds')" />
  <CampaignFilterChips v-model="filter" :options="options" :label="t('campaignFilterLabel')" />
  <AppErrorView
    v-if="failed && campaigns.failure"
    :message="failureMessage(translate, campaigns.failure)"
    :retry-label="t('retry')"
    @retry="campaigns.loadAds()"
  />
  <div v-else-if="loading" class="d-flex flex-column ga-3" role="status" aria-busy="true" :aria-label="t('loading')">
    <AdRequestCardSkeleton v-for="index in 3" :key="index" />
  </div>
  <section v-else-if="items.length" class="d-flex flex-column ga-3" :aria-label="t('homeNavAds')">
    <AdRequestCard v-for="ad in items" :key="ad.id" :ad="ad" />
  </section>
  <AppEmptyView v-else :title="emptyTitle" :icon="mdiBullhornOutline" />
</template>
