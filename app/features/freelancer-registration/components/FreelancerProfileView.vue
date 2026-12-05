<script setup lang="ts">
import { mdiCheckDecagram } from '@mdi/js'
import { countryName } from '~/core/catalog/countries'
import { PLATFORM_ICONS } from '~/core/registration/registration.labels'
import { percentText } from '~/core/utils/percent'
import { wilayaLabel } from '~/features/company/wilayas'
import { EXPERIENCE_LABELS, PROVIDER_TYPE_LABELS, SOCIAL_LINK_LABELS } from '~/features/freelancer-registration/freelancer.labels'
import { useFreelanceDomains } from '~/features/freelancer-registration/stores/freelance-domains.store'
import { useFreelancerStore } from '~/features/freelancer-registration/stores/freelancer.store'
import { SOCIAL_LINK_PLATFORMS } from '~/features/freelancer-registration/types/freelancer.types'
import { regionLabel } from '~/features/influencer-registration/registration.labels'

defineProps<{ name: string; photo: string | null; verified: boolean; editTo: string | null }>()

const freelancer = useFreelancerStore()
const catalog = useFreelanceDomains()
const { t, locale } = useI18n()

onMounted(() => {
  catalog.load()
})

const current = computed(() => freelancer.registration)
const language = computed(() => locale.value.slice(0, 2))
const separator = computed(() => t('listSeparator'))
const percent = (value: number) => `${percentText(Math.round(value))}%`

const fullName = computed(() =>
  [current.value?.personal.firstName, current.value?.personal.lastName].filter(Boolean).join(' '),
)

const providerType = computed(() => {
  const type = current.value?.type.providerType ?? null
  return type === null ? '' : t(PROVIDER_TYPE_LABELS[type])
})

const experience = computed(() => {
  const years = current.value?.experience.experienceYears ?? null
  return years === null ? '' : t(EXPERIENCE_LABELS[years])
})

const serviceArea = computed(() => {
  const scope = current.value?.scope
  if (!scope) {
    return ''
  }
  const places = scope.countries.map((share) => {
    const regions = Object.entries(share.regions)
      .filter(([, value]) => value > 0)
      .map(([key, value]) => `${regionLabel(t, key)} ${percent(value)}`)
    const country = `${countryName(share.country, language.value)} ${percent(share.percent)}`
    return regions.length > 0 ? `${country} (${regions.join(separator.value)})` : country
  })
  return [...places, ...(scope.remote ? [t('flRemote')] : [])].join(separator.value)
})

const address = computed(() => {
  const personal = current.value?.personal
  if (!personal || personal.hasLegalDocument !== true) {
    return ''
  }
  const wilaya = personal.wilaya === '' ? '' : wilayaLabel(personal.wilaya, locale.value)
  return [wilaya, personal.address].filter((part) => part !== '').join(separator.value)
})

const socialLinks = computed(() =>
  SOCIAL_LINK_PLATFORMS.flatMap((platform) => {
    const url = current.value?.contact.socialLinks[platform]
    return url ? [{ platform, url }] : []
  }),
)

const portfolio = computed(() =>
  freelancer.portfolio.map((item) => ({ id: item.id, title: '', link: item.link, fileName: item.fileName, fileUrl: item.fileUrl })),
)
</script>

<template>
  <AppProfileHeader
    :name="name"
    :subtitle="fullName"
    :photo="photo"
    :bio="current?.scope.bio ?? ''"
    :edit-to="editTo"
  >
    <template #chips>
      <AppStatusChip v-if="providerType" :label="providerType" tone="gold" />
      <AppStatusChip
        :label="verified ? t('verified') : t('homeNotVerified')"
        :tone="verified ? 'success' : 'neutral'"
        :icon="verified ? mdiCheckDecagram : undefined"
      />
    </template>
  </AppProfileHeader>

  <AppSectionCard v-if="current?.specialties.domains.length" :title="t('profileServiceDomains')">
    <div v-for="choice in current.specialties.domains" :key="choice.domain" class="x10-freelancer__domain d-flex flex-column ga-2">
      <p class="x10-freelancer__domain-title">{{ catalog.domainLabel(choice.domain) }}</p>
      <div v-if="choice.branches.length" class="d-flex flex-wrap ga-2">
        <AppTag v-for="branch in choice.branches" :key="branch" tone="outline">{{ catalog.branchLabel(choice.domain, branch) }}</AppTag>
      </div>
    </div>
  </AppSectionCard>

  <AppSectionCard v-if="experience || serviceArea || address" :title="t('profileExperienceArea')">
    <div>
      <AppInfoRow v-if="experience" :label="t('flExperienceTitle')" :value="experience" />
      <AppInfoRow v-if="serviceArea" :label="t('profileServiceArea')" :value="serviceArea" />
      <AppInfoRow v-if="address" :label="t('address')" :value="address" />
    </div>
  </AppSectionCard>

  <AppSectionCard v-if="portfolio.length" :title="t('portfolioTitle')">
    <AppPortfolioGrid :items="portfolio" />
  </AppSectionCard>

  <AppSectionCard v-if="socialLinks.length" :title="t('profileSocialLinks')">
    <div>
      <AppLinkRow
        v-for="link in socialLinks"
        :key="link.platform"
        :icon="PLATFORM_ICONS[link.platform]"
        :title="SOCIAL_LINK_LABELS[link.platform]"
        :subtitle="link.url"
        :href="link.url"
      />
    </div>
  </AppSectionCard>

  <AppSectionCard v-if="current" :title="t('profileContact')">
    <div>
      <AppInfoRow v-if="current.contact.phone" :label="t('profilePhone')" :value="current.contact.phone" ltr />
      <AppInfoRow v-if="current.contact.backupPhone" :label="t('profileExtraPhone')" :value="current.contact.backupPhone" ltr />
      <AppInfoRow v-if="current.contact.email" :label="t('email')" :value="current.contact.email" ltr />
    </div>
  </AppSectionCard>
</template>

<style scoped>
.x10-freelancer__domain {
  padding: 12px;
  border-radius: 14px;
  background-color: rgb(var(--v-theme-surface-low));
}

.x10-freelancer__domain-title {
  font-size: 0.875rem;
  font-weight: 800;
}
</style>
