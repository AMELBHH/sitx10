import {
  mdiBookmarkOutline,
  mdiCheckCircleOutline,
  mdiCloseCircleOutline,
  mdiCogOutline,
  mdiFolderOutline,
  mdiHelpCircleOutline,
  mdiImageOutline,
  mdiInformationOutline,
  mdiLayersOutline,
  mdiLifebuoy,
  mdiMedalOutline,
  mdiMessageTextOutline,
  mdiNewspaperVariantOutline,
  mdiPhoneOutline,
  mdiScaleBalance,
  mdiStarOutline,
  mdiViewGridOutline,
} from '@mdi/js'
import { filteredListRoute } from '~/features/home/home.routes'
import type { HomeLink, HomeMenu, HomeRole } from '~/features/home/types/home.types'
import { SupportRoutes } from '~/features/support/support.routes'

const link = (key: string, icon: string, to: string | null = null): HomeLink => ({ key, label: key, icon, to })

const articles = link('menuArticles', mdiNewspaperVariantOutline)
const adFormats = link('menuAdFormats', mdiLayersOutline)
const portfolios = link('menuBrowsePortfolio', mdiImageOutline)
const saved = link('menuSaved', mdiBookmarkOutline)
const settings = link('menuSettings', mdiCogOutline, SupportRoutes.legal)
const help = link('menuHelp', mdiLifebuoy, SupportRoutes.inquiries)
const contact = link('menuContact', mdiPhoneOutline, SupportRoutes.newInquiry)

const PRIMARY: Readonly<Record<HomeRole, readonly HomeLink[]>> = {
  influencer: [
    link('menuPlatformServices', mdiViewGridOutline),
    articles,
    adFormats,
    link('menuRejectedAds', mdiCloseCircleOutline, filteredListRoute('influencer', 'rejected')),
    link('menuCompletedAds', mdiCheckCircleOutline, filteredListRoute('influencer', 'completed')),
    link('menuDisputes', mdiScaleBalance),
  ],
  client: [
    link('menuProServices', mdiViewGridOutline),
    articles,
    adFormats,
    portfolios,
    link('menuBrowseProjects', mdiFolderOutline),
    saved,
    link('menuMyCompletedAds', mdiCheckCircleOutline),
    link('menuMyRejectedAds', mdiCloseCircleOutline),
  ],
  freelancer: [articles, adFormats, portfolios, link('menuRejectedTasks', mdiCloseCircleOutline), saved],
}

const PLATFORM: Readonly<Record<HomeRole, readonly HomeLink[]>> = {
  influencer: [
    link('menuAbout', mdiInformationOutline),
    link('menuWhyUs', mdiStarOutline),
    link('menuFaq', mdiHelpCircleOutline),
    link('menuFeedback', mdiMessageTextOutline, SupportRoutes.newInquiry),
    settings,
    help,
    contact,
  ],
  client: [
    link('menuAbout', mdiInformationOutline),
    link('menuWhyUsQuestion', mdiStarOutline),
    link('menuFaq', mdiHelpCircleOutline),
    link('menuBenefits', mdiMedalOutline),
    settings,
    help,
    contact,
  ],
  freelancer: [
    link('menuAbout', mdiInformationOutline),
    link('menuWhyUsQuestion', mdiStarOutline),
    link('menuFaq', mdiHelpCircleOutline),
    link('menuBenefits', mdiMedalOutline),
    settings,
    help,
    contact,
  ],
}

export const menuFor = (role: HomeRole): HomeMenu => ({ primary: PRIMARY[role], platform: PLATFORM[role] })
