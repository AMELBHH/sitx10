<script setup lang="ts">
import { mdiCheckDecagram } from '@mdi/js'
import { countryName } from '~/core/catalog/countries'
import { PLATFORM_ICONS, platformLabel } from '~/core/registration/registration.labels'
import { formatNumber } from '~/core/utils/format'
import { percentText } from '~/core/utils/percent'
import { useCategoryCatalog } from '~/features/catalog/category-catalog.store'
import RegistrationPlatformAudience from '~/features/influencer-registration/components/RegistrationPlatformAudience.vue'
import { AUDIENCE_AGES } from '~/features/influencer-registration/registration.catalog'
import { ageLabel, languageKey, LEVEL_LABELS, regionLabel } from '~/features/influencer-registration/registration.labels'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'
import type { SocialAccount } from '~/features/influencer-registration/types/registration.types'

defineProps<{ name: string; photo: string | null; verified: boolean; editTo: string | null }>()

const registration = useRegistrationStore()
const catalog = useCategoryCatalog()
const { t, locale } = useI18n()

onMounted(() => {
  catalog.load()
})

const current = computed(() => registration.registration)
const language = computed(() => locale.value.slice(0, 2))
const percent = (value: number) => `${percentText(Math.round(value))}%`

const fullName = computed(() =>
  [current.value?.personal.firstName, current.value?.personal.lastName].filter(Boolean).join(' '),
)

const followers = (account: SocialAccount) =>
  account.followers > 0 ? formatNumber(account.followers, locale.value, { notation: 'compact' }) : ''

const audience = computed(() => current.value?.optional.audience ?? null)
const linkedAccounts = computed(() => registration.socialAccounts.filter((account) => account.linked))

const ages = computed(() =>
  AUDIENCE_AGES.flatMap((id) => {
    const value = audience.value?.ages[id] ?? 0
    return value > 0 ? [{ id, label: ageLabel(t, id), value }] : []
  }),
)

const gender = computed(() => {
  const shares = audience.value?.gender ?? {}
  return { female: shares.female ?? 0, male: shares.male ?? 0, unspecified: shares.unspecified ?? 0 }
})
const hasGender = computed(() => gender.value.female + gender.value.male + gender.value.unspecified > 0)
const genderSummary = computed(() =>
  [`${t('audFemale')} ${percent(gender.value.female)}`, `${t('audMale')} ${percent(gender.value.male)}`].join(t('listSeparator')),
)

const places = computed(() =>
  (audience.value?.countries ?? []).flatMap((share) => [
    `${countryName(share.country, language.value)} ${percent(share.percent)}`,
    ...Object.entries(share.regions)
      .filter(([, value]) => value > 0)
      .map(([key, value]) => `${regionLabel(t, key)} ${percent(value)}`),
  ]),
)

const hasAudience = computed(() => ages.value.length > 0 || hasGender.value || places.value.length > 0)

const contentLanguages = computed(() =>
  (current.value?.profile.contentLanguages ?? []).map(
    (item) => `${item.name !== '' ? item.name : t(languageKey(item.code))} (${t(LEVEL_LABELS[item.level])})`,
  ),
)
const addressLanguages = computed(() => (current.value?.profile.addressLanguages ?? []).map((code) => t(languageKey(code))))
</script>

<template>
  <AppProfileHeader
    :name="name"
    :subtitle="fullName"
    :photo="photo"
    :bio="current?.optional.bio ?? ''"
    :edit-to="editTo"
  >
    <template #chips>
      <AppStatusChip
        :label="verified ? t('verified') : t('homeNotVerified')"
        :tone="verified ? 'success' : 'neutral'"
        :icon="verified ? mdiCheckDecagram : undefined"
      />
    </template>
  </AppProfileHeader>

  <AppSectionCard
    v-if="current && (current.profile.primaryCategories.length || current.profile.secondaryCategories.length)"
    :title="t('profileInfluenceFields')"
  >
    <template v-if="current.profile.primaryCategories.length">
      <p class="x10-profile__label">{{ t('profilePrimary') }}</p>
      <div class="d-flex flex-wrap ga-2">
        <AppTag v-for="code in current.profile.primaryCategories" :key="code" tone="gold">{{ catalog.label(code) }}</AppTag>
      </div>
    </template>
    <template v-if="current.profile.secondaryCategories.length">
      <p class="x10-profile__label">{{ t('profileSecondary') }}</p>
      <div class="d-flex flex-wrap ga-2">
        <AppTag v-for="code in current.profile.secondaryCategories" :key="code">{{ catalog.label(code) }}</AppTag>
      </div>
    </template>
  </AppSectionCard>

  <AppSectionCard v-if="registration.socialAccounts.length" :title="t('profileSocialAccounts')">
    <div>
      <AppLinkRow
        v-for="account in registration.socialAccounts"
        :key="account.id"
        :icon="PLATFORM_ICONS[account.platform]"
        :title="platformLabel(t, account.platform)"
        :subtitle="account.accountName || account.username"
        :href="account.url"
      >
        <template #meta>
          <p class="x10-profile__source" :class="{ 'x10-profile__source--auto': account.source === 'auto' }">
            {{ account.source === 'auto' ? t('profileAutoUpdated') : t('profileManualEntry') }}
          </p>
        </template>
        <template v-if="followers(account)" #trailing>
          <div class="x10-profile__followers flex-shrink-0">
            <p class="x10-profile__count">{{ followers(account) }}</p>
            <p class="x10-profile__label">{{ t('profileFollower') }}</p>
          </div>
        </template>
      </AppLinkRow>
    </div>
  </AppSectionCard>

  <AppSectionCard
    v-for="account in linkedAccounts"
    :key="`audience-${account.id}`"
    :title="t('profilePlatformAudience', { platform: platformLabel(t, account.platform) })"
  >
    <RegistrationPlatformAudience :audience="account.audience" />
  </AppSectionCard>

  <AppSectionCard v-if="hasAudience" :title="t('profileAudience')">
    <template v-if="ages.length">
      <p class="x10-profile__label">{{ t('profileAudienceAges') }}</p>
      <div class="d-flex flex-column ga-2">
        <div v-for="age in ages" :key="age.id" class="x10-profile__bar-row d-flex align-center ga-2">
          <span class="x10-profile__bar-label"><bdi :dir="age.id === 'under18' ? undefined : 'ltr'">{{ age.label }}</bdi></span>
          <span class="x10-profile__bar d-flex"><span class="x10-profile__bar-fill" :style="{ width: `${Math.min(age.value, 100)}%` }" /></span>
          <span class="x10-profile__bar-value"><bdi dir="ltr">{{ percent(age.value) }}</bdi></span>
        </div>
      </div>
    </template>
    <template v-if="hasGender">
      <p class="x10-profile__label">{{ t('profileAudienceGender') }}</p>
      <div class="x10-profile__split d-flex" role="img" :aria-label="genderSummary">
        <span v-if="gender.female" class="x10-profile__split-female" :style="{ flexGrow: gender.female }" />
        <span v-if="gender.male" class="x10-profile__split-male" :style="{ flexGrow: gender.male }" />
        <span v-if="gender.unspecified" class="x10-profile__split-other" :style="{ flexGrow: gender.unspecified }" />
      </div>
      <div class="x10-profile__legend d-flex flex-wrap justify-space-between ga-2">
        <span class="d-flex align-center ga-2"><span class="x10-profile__key x10-profile__split-female" />{{ t('audFemale') }} <bdi dir="ltr">{{ percent(gender.female) }}</bdi></span>
        <span class="d-flex align-center ga-2"><span class="x10-profile__key x10-profile__split-male" />{{ t('audMale') }} <bdi dir="ltr">{{ percent(gender.male) }}</bdi></span>
        <span v-if="gender.unspecified" class="d-flex align-center ga-2"><span class="x10-profile__key x10-profile__split-other" />{{ t('audUnspecified') }} <bdi dir="ltr">{{ percent(gender.unspecified) }}</bdi></span>
      </div>
    </template>
    <template v-if="places.length">
      <p class="x10-profile__label">{{ t('profileAudiencePlaces') }}</p>
      <div class="d-flex flex-wrap ga-2">
        <AppTag v-for="(place, index) in places" :key="index">{{ place }}</AppTag>
      </div>
    </template>
  </AppSectionCard>

  <AppSectionCard v-if="contentLanguages.length || addressLanguages.length" :title="t('profileLanguages')">
    <template v-if="contentLanguages.length">
      <p class="x10-profile__label">{{ t('profileContentLanguages') }}</p>
      <div class="d-flex flex-wrap ga-2">
        <AppTag v-for="(item, index) in contentLanguages" :key="index">{{ item }}</AppTag>
      </div>
    </template>
    <template v-if="addressLanguages.length">
      <p class="x10-profile__label">{{ t('profileAddressLanguages') }}</p>
      <div class="d-flex flex-wrap ga-2">
        <AppTag v-for="(item, index) in addressLanguages" :key="item" tone="gold">
          <span class="x10-profile__rank d-flex align-center justify-center">{{ index + 1 }}</span>
          {{ item }}
        </AppTag>
      </div>
    </template>
  </AppSectionCard>

  <AppSectionCard v-if="registration.portfolio.length" :title="t('portfolioTitle')">
    <AppPortfolioGrid :items="registration.portfolio" />
  </AppSectionCard>

  <AppSectionCard v-if="current" :title="t('profileContact')">
    <div>
      <AppInfoRow v-if="current.contact.phone" :label="t('profilePhone')" :value="current.contact.phone" ltr />
      <AppInfoRow v-if="current.contact.whatsapp" :label="t('profileWhatsapp')" :value="current.contact.whatsapp" ltr />
      <AppInfoRow v-if="current.contact.email" :label="t('email')" :value="current.contact.email" ltr />
      <AppInfoRow v-if="current.contact.deliveryAddress" :label="t('profileDeliveryAddress')" :value="current.contact.deliveryAddress" />
    </div>
  </AppSectionCard>
</template>

<style scoped>
.x10-profile__label {
  color: rgb(var(--v-theme-ink-muted));
  font-size: 0.75rem;
  font-weight: 700;
}

.x10-profile__source {
  margin-top: 2px;
  color: rgb(var(--v-theme-ink-secondary));
  font-size: 0.71875rem;
  font-weight: 700;
}

.x10-profile__source--auto {
  color: color-mix(in srgb, rgb(var(--v-theme-success)) 70%, rgb(var(--v-theme-on-surface)));
}

.x10-profile__followers {
  text-align: end;
}

.x10-profile__count {
  font-size: 0.875rem;
  font-weight: 800;
}

.x10-profile__bar-row {
  font-size: 0.78125rem;
}

.x10-profile__bar-label {
  flex-shrink: 0;
  width: 64px;
  color: rgb(var(--v-theme-ink-secondary));
}

.x10-profile__bar {
  flex: 1;
  height: 8px;
  overflow: hidden;
  border-radius: 999px;
  background-color: rgb(var(--v-theme-surface-high));
}

.x10-profile__bar-fill {
  border-radius: 999px;
  background-color: rgb(var(--v-theme-gold));
}

.x10-profile__bar-value {
  flex-shrink: 0;
  width: 44px;
  font-weight: 800;
  text-align: end;
}

.x10-profile__split {
  height: 10px;
  gap: 2px;
  overflow: hidden;
  border-radius: 999px;
}

.x10-profile__split > span {
  flex-basis: 0;
}

.x10-profile__split-female {
  background-color: rgb(var(--v-theme-gold));
}

.x10-profile__split-male {
  background-color: rgb(var(--v-theme-ink-secondary));
}

.x10-profile__split-other {
  background-color: rgb(var(--v-theme-border-strong));
}

.x10-profile__legend {
  font-size: 0.78125rem;
  font-weight: 700;
}

.x10-profile__key {
  width: 10px;
  height: 10px;
  border-radius: 3px;
}

.x10-profile__rank {
  width: 20px;
  height: 20px;
  margin-inline-start: -6px;
  border-radius: 50%;
  background-color: rgb(var(--v-theme-surface));
  font-size: 0.71875rem;
  font-weight: 800;
}
</style>
