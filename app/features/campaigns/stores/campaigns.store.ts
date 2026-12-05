import { defineStore } from 'pinia'
import { useApi } from '~/core/api/use-api'
import { useRequestState } from '~/core/store/run'
import { collectPages } from '~/core/utils/pagination'
import { stageCounts } from '~/features/campaigns/campaigns.stages'
import { createCampaignsService } from '~/features/campaigns/services/campaigns.service'
import type { AdRequestSummary, CampaignsAction } from '~/features/campaigns/types/campaigns.types'

export const useCampaignsStore = defineStore('campaigns', () => {
  const service = createCampaignsService(useApi())

  const request = useRequestState<CampaignsAction>()
  const { run } = request

  const ads = shallowRef<readonly AdRequestSummary[]>([])
  const agreements = shallowRef<readonly AdRequestSummary[]>([])
  const adsLoaded = ref(false)
  const agreementsLoaded = ref(false)

  const adCounts = computed(() => stageCounts(ads.value))

  const loadAds = () =>
    run('loadAds', () => collectPages(service.influencerAds), (items) => {
      ads.value = items
      adsLoaded.value = true
    })

  const loadAgreements = () =>
    run('loadAgreements', () => collectPages(service.companyAgreements), (items) => {
      agreements.value = items
      agreementsLoaded.value = true
    })

  return { ...request, ads, agreements, adsLoaded, agreementsLoaded, adCounts, loadAds, loadAgreements }
})
