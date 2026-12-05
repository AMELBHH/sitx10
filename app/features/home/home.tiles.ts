import {
  mdiAccountMultipleOutline,
  mdiAccountPlusOutline,
  mdiAlertOutline,
  mdiBriefcaseOutline,
  mdiBullhornOutline,
  mdiChatOutline,
  mdiCheckCircleOutline,
  mdiClipboardTextOutline,
  mdiClockOutline,
  mdiFileDocumentOutline,
  mdiPackageVariantClosed,
  mdiPencilOutline,
  mdiScaleBalance,
  mdiSendOutline,
  mdiStarOutline,
} from '@mdi/js'
import { filteredListRoute, HomeRoutes } from '~/features/home/home.routes'
import type { HomeTile, TileTone } from '~/features/home/types/home.types'

type InfluencerCounts = Readonly<
  Record<'new' | 'negotiating' | 'awaitingStart' | 'awaitingDelivery' | 'awaitingPublish' | 'disputed', number>
>

const tile = (key: string, icon: string, tone: TileTone, count: number | null, to: string | null = null): HomeTile => ({
  key,
  label: key,
  icon,
  tone,
  count,
  to,
})

const generateAccounts = tile('tileGenerateAccounts', mdiAccountPlusOutline, 'shortcut', null)
const influencersList = (tone: TileTone) => tile('tileInfluencersList', mdiStarOutline, tone, null)

export const influencerTiles = (counts: InfluencerCounts): readonly HomeTile[] => {
  const ads = (filter: keyof InfluencerCounts) => filteredListRoute('influencer', filter)
  return [
    tile('tileNewAds', mdiBullhornOutline, 'gold', counts.new, ads('new')),
    tile('tileNegotiatingAds', mdiChatOutline, 'plain', counts.negotiating, ads('negotiating')),
    tile('tileContracts', mdiFileDocumentOutline, 'plain', 0),
    tile('tileAdsAwaitingStart', mdiClockOutline, 'plain', counts.awaitingStart, ads('awaitingStart')),
    tile('tileAdsAwaitingDelivery', mdiPackageVariantClosed, 'plain', counts.awaitingDelivery, ads('awaitingDelivery')),
    tile('tileDisputedWork', mdiAlertOutline, 'alert', counts.disputed, ads('disputed')),
    tile('tileAdsAwaitingPublish', mdiSendOutline, 'plain', counts.awaitingPublish, ads('awaitingPublish')),
    tile('tileClients', mdiAccountMultipleOutline, 'shortcut', null),
    generateAccounts,
  ]
}

export const clientTiles = (): readonly HomeTile[] => [
  influencersList('gold'),
  tile('tileCustomPromotion', mdiPencilOutline, 'plain', null),
  tile('homeNavAgreements', mdiBriefcaseOutline, 'plain', null, HomeRoutes.client.agreements),
  generateAccounts,
]

export const freelancerTiles = (): readonly HomeTile[] => [
  tile('tileNewTasks', mdiClipboardTextOutline, 'gold', 0),
  tile('tileNegotiatingTasks', mdiChatOutline, 'plain', 0),
  tile('tileContracts', mdiFileDocumentOutline, 'plain', 0),
  tile('tileTasksAwaitingStart', mdiClockOutline, 'plain', 0),
  tile('tileTasksAwaitingDelivery', mdiPackageVariantClosed, 'plain', 0),
  tile('tileDisputedWork', mdiAlertOutline, 'alert', 0),
  tile('tileDisputes', mdiScaleBalance, 'alert', 0),
  tile('tileCompletedTasks', mdiCheckCircleOutline, 'plain', 0),
  influencersList('shortcut'),
  tile('tileAgreementsShort', mdiBriefcaseOutline, 'shortcut', null, HomeRoutes.freelancer.agreements),
  generateAccounts,
]
