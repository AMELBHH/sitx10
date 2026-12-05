import type { ApiClient } from '~/core/api/api-client'
import { ApiEndpoints } from '~/core/api/endpoints'
import { guard } from '~/core/utils/result'
import { companyAdsPageSchema, influencerAdsPageSchema } from '~/features/campaigns/services/campaigns.schemas'

export const createCampaignsService = (api: ApiClient) => ({
  influencerAds: (page: number) =>
    guard(async () => influencerAdsPageSchema.parse(await api.get(ApiEndpoints.influencerAdRequests, { query: { page } }))),

  companyAgreements: (page: number) =>
    guard(async () =>
      companyAdsPageSchema.parse(await api.get(ApiEndpoints.companyAdRequests, { query: { status: 'agreed', page } })),
    ),
})

export type CampaignsService = ReturnType<typeof createCampaignsService>
