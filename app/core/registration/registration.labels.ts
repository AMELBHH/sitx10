import {
  mdiAt,
  mdiBriefcaseOutline,
  mdiCameraOutline,
  mdiChatOutline,
  mdiFacebook,
  mdiLink,
  mdiMusicNote,
  mdiPlayBoxOutline,
  mdiSend,
  mdiTextBoxOutline,
  mdiWeb,
} from '@mdi/js'
import { FINANCIAL_INSTITUTIONS } from '~/core/registration/registration.catalog'
import type { SocialPlatform } from '~/core/registration/registration.types'

type Translate = (key: string) => string

const PLATFORM_NAMES: Readonly<Record<SocialPlatform, string | { key: string }>> = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  snapchat: 'Snapchat',
  x: 'X',
  linkedin: 'LinkedIn',
  telegram: 'Telegram',
  website: { key: 'platformWebsite' },
  blog: { key: 'platformBlog' },
  other: { key: 'platformOther' },
}

export const PLATFORM_ICONS: Readonly<Record<SocialPlatform, string>> = {
  facebook: mdiFacebook,
  instagram: mdiCameraOutline,
  tiktok: mdiMusicNote,
  youtube: mdiPlayBoxOutline,
  snapchat: mdiChatOutline,
  x: mdiAt,
  linkedin: mdiBriefcaseOutline,
  telegram: mdiSend,
  website: mdiWeb,
  blog: mdiTextBoxOutline,
  other: mdiLink,
}

export const platformLabel = (t: Translate, platform: SocialPlatform) => {
  const name = PLATFORM_NAMES[platform]
  return typeof name === 'string' ? name : t(name.key)
}

const INSTITUTIONS: readonly string[] = FINANCIAL_INSTITUTIONS

export const institutionLabel = (t: Translate, id: string) =>
  INSTITUTIONS.includes(id) ? t(`inst${id.charAt(0).toUpperCase()}${id.slice(1)}`) : id
