<script setup lang="ts">
import { mdiBriefcaseOutline } from '@mdi/js'
import { failureMessage } from '~/core/errors/failure-message'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import AgreementCard from '~/features/campaigns/components/AgreementCard.vue'
import AgreementCardSkeleton from '~/features/campaigns/components/AgreementCardSkeleton.vue'
import CampaignFilterChips from '~/features/campaigns/components/CampaignFilterChips.vue'
import { FILTER_LABELS } from '~/features/campaigns/campaigns.labels'
import { filterAds } from '~/features/campaigns/campaigns.stages'
import { useCampaignQuery } from '~/features/campaigns/composables/use-campaign-query'
import { useCampaignsStore } from '~/features/campaigns/stores/campaigns.store'
import { AGREEMENT_FILTERS } from '~/features/campaigns/types/campaigns.types'
import type { AgreementFilter, FilterOption } from '~/features/campaigns/types/campaigns.types'

const props = defineProps<{ live: boolean }>()

const campaigns = useCampaignsStore()
const { t } = useI18n()
const { translate } = useFailureFeedback()
const { filter, query } = useCampaignQuery(AGREEMENT_FILTERS, 'all')

const options = computed((): FilterOption<AgreementFilter>[] =>
  AGREEMENT_FILTERS.map((value) => ({ value, label: t(FILTER_LABELS[value]), count: null, highlight: false })),
)

const items = computed(() => (props.live ? filterAds(campaigns.agreements, filter.value, query.value) : []))
const failed = computed(
  () => props.live && campaigns.action === 'loadAgreements' && campaigns.status === 'failure' && !campaigns.agreementsLoaded,
)
const loading = computed(() => props.live && !campaigns.agreementsLoaded && !failed.value)
const emptyTitle = computed(() => (query.value.trim() === '' ? t('campaignNoAgreements') : t('campaignNoResults')))

onMounted(() => {
  if (props.live) {
    campaigns.loadAgreements()
  }
})
</script>

<template>
  <AppSearchField v-model="query" :label="t('campaignSearchAgreementsLabel')" :placeholder="t('campaignSearchAgreements')" />
  <CampaignFilterChips v-model="filter" :options="options" :label="t('campaignFilterLabel')" />
  <AppErrorView
    v-if="failed && campaigns.failure"
    :message="failureMessage(translate, campaigns.failure)"
    :retry-label="t('retry')"
    @retry="campaigns.loadAgreements()"
  />
  <div v-else-if="loading" class="d-flex flex-column ga-3" role="status" aria-busy="true" :aria-label="t('loading')">
    <AgreementCardSkeleton v-for="index in 3" :key="index" />
  </div>
  <section v-else-if="items.length" class="d-flex flex-column ga-3" :aria-label="t('homeNavAgreements')">
    <AgreementCard v-for="ad in items" :key="ad.id" :ad="ad" />
  </section>
  <AppEmptyView v-else :title="emptyTitle" :icon="mdiBriefcaseOutline" />
</template>
