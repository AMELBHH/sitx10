import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { createPinia, setActivePinia } from 'pinia'
import { describe, expect, it, vi } from 'vitest'
import type { ApiClient, ApiQuery } from '~/core/api/api-client'
import { ApiEndpoints } from '~/core/api/endpoints'
import { agreementStepIndex, filterAds, stageCounts, stageOf, waitingFor } from '~/features/campaigns/campaigns.stages'
import { companyAdsPageSchema, influencerAdsPageSchema } from '~/features/campaigns/services/campaigns.schemas'
import { useCampaignsStore } from '~/features/campaigns/stores/campaigns.store'
import type { AdRequestSummary } from '~/features/campaigns/types/campaigns.types'

const { setup } = vi.hoisted(() => ({ setup: { api: null as ApiClient | null } }))

mockNuxtImport('useNuxtApp', (original) => () => {
  const app = original()
  return new Proxy(app, { get: (target, key) => (key === '$api' ? setup.api : Reflect.get(target, key)) })
})

type Request = { readonly path: string; readonly query: ApiQuery | undefined }

const pagedApi = (respond: (request: Request) => unknown) => {
  const requests: Request[] = []
  const fail = () => Promise.reject(new Error('unexpected call'))
  const api: ApiClient = {
    get: async (path, options) => {
      const request = { path, query: options?.query }
      requests.push(request)
      return respond(request)
    },
    post: fail,
    patch: fail,
    put: fail,
    delete: fail,
    download: async () => new Blob([]),
  }
  return { api, requests }
}

const adJson = (overrides: Record<string, unknown> = {}) => ({
  id: 1,
  code: 'AD-000001',
  client: { companyId: 4, name: 'Café Nour' },
  requiresTravel: false,
  needsPlatformServices: true,
  entryMode: 'template',
  formats: ['reel', 'carousel'],
  platforms: ['instagram'],
  budgetAmount: '15000.00',
  currency: 'DZD',
  publishDeadline: '2026-12-20',
  status: 'awaitingInfluencer',
  agreedAt: null,
  ...overrides,
})

const summary = (overrides: Partial<AdRequestSummary> = {}): AdRequestSummary => ({
  id: 1,
  code: 'AD-000001',
  partnerName: 'Café Nour',
  status: 'awaitingInfluencer',
  entryMode: 'template',
  formats: ['reel'],
  platforms: ['instagram'],
  requiresTravel: false,
  needsPlatformServices: false,
  budgetAmount: 15000,
  currency: 'DZD',
  publishDeadline: null,
  agreedAt: null,
  ...overrides,
})

describe('campaign schemas', () => {
  it('reads an influencer page with the advertiser name', () => {
    const page = influencerAdsPageSchema.parse({ count: 1, next: null, previous: null, results: [adJson({ status: 'brandNew' })] })
    const ad = page.items[0]

    expect(ad).toMatchObject({ partnerName: 'Café Nour', status: 'unknown', formats: ['reel'], budgetAmount: 15000 })
    expect(ad?.publishDeadline?.getDate()).toBe(20)
  })

  it('reads a company page with the influencer name', () => {
    const page = companyAdsPageSchema.parse({
      count: 1,
      next: null,
      results: [{ ...adJson({ status: 'agreed' }), client: undefined, influencer: { userId: 9, profileId: 2, name: 'Sara' } }],
    })

    expect(page.items[0]).toMatchObject({ partnerName: 'Sara', status: 'agreed', entryMode: 'template' })
  })
})

describe('campaign stages', () => {
  it('maps backend statuses to the stages of the design', () => {
    expect(stageOf('awaitingInfluencer')).toBe('new')
    expect(stageOf('clientReviewing')).toBe('negotiating')
    expect(stageOf('agreed')).toBe('awaitingStart')
    expect(stageOf('draft')).toBeNull()
    expect(waitingFor('clientReviewing')).toBe('client')
    expect(waitingFor('clientReplied')).toBe('platform')
    expect(agreementStepIndex('awaitingStart')).toBe(1)
  })

  it('counts, filters and searches by name or code', () => {
    const items = [
      summary(),
      summary({ id: 2, code: 'AD-000002', partnerName: 'Atlas', status: 'influencerReplied' }),
      summary({ id: 3, code: 'AD-000003', partnerName: 'Atlas', status: 'agreed' }),
    ]

    expect(stageCounts(items)).toMatchObject({ new: 1, negotiating: 1, awaitingStart: 1, completed: 0 })
    expect(filterAds(items, 'negotiating', '').map((item) => item.id)).toEqual([2])
    expect(filterAds(items, 'all', 'atlas').map((item) => item.id)).toEqual([2, 3])
    expect(filterAds(items, 'all', '000001').map((item) => item.id)).toEqual([1])
  })
})

describe('campaigns store', () => {
  it('loads every page of the influencer ads', async () => {
    const { api, requests } = pagedApi(({ query }) =>
      query?.page === 1
        ? { count: 2, next: 'https://api.test/campaigns/influencer/ad-requests/?page=2', results: [adJson()] }
        : { count: 2, next: null, results: [adJson({ id: 2, status: 'agreed' })] },
    )
    setup.api = api
    setActivePinia(createPinia())
    const store = useCampaignsStore()

    await store.loadAds()

    expect(requests.map((request) => request.query?.page)).toEqual([1, 2])
    expect(requests.every((request) => request.path === ApiEndpoints.influencerAdRequests)).toBe(true)
    expect(store.ads.map((ad) => ad.id)).toEqual([1, 2])
    expect(store.adCounts).toMatchObject({ new: 1, awaitingStart: 1 })
  })

  it('asks the company list for agreed requests only', async () => {
    const { api, requests } = pagedApi(() => ({ count: 0, next: null, results: [] }))
    setup.api = api
    setActivePinia(createPinia())
    const store = useCampaignsStore()

    await store.loadAgreements()

    expect(requests[0]).toEqual({ path: ApiEndpoints.companyAdRequests, query: { status: 'agreed', page: 1 } })
    expect(store.agreementsLoaded).toBe(true)
  })
})
