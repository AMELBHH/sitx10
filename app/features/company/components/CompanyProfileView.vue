<script setup lang="ts">
import { mdiCheckDecagram } from '@mdi/js'
import { PLATFORM_ICONS, platformLabel } from '~/core/registration/registration.labels'
import { moneyText } from '~/core/utils/format'
import { OTHER_ACTIVITY, OTHER_ROLE } from '~/features/company/company.catalog'
import { activityAreaKey, companyRoleKey } from '~/features/company/company.labels'
import { useCompanyStore } from '~/features/company/stores/company.store'
import { wilayaLabel } from '~/features/company/wilayas'

defineProps<{ name: string; photo: string | null; verified: boolean; editTo: string | null }>()

const company = useCompanyStore()
const { t, locale } = useI18n()

const profile = computed(() => company.profile)

const activities = computed(() => {
  const presence = profile.value?.presence
  if (!presence) {
    return []
  }
  return presence.activityAreas.map((area) =>
    area === OTHER_ACTIVITY && presence.activityOther !== '' ? presence.activityOther : t(activityAreaKey(area)),
  )
})

const headquarters = computed(() => {
  const business = profile.value?.business
  if (!business) {
    return ''
  }
  const wilaya = business.wilaya === '' ? '' : wilayaLabel(business.wilaya, locale.value)
  return [wilaya, business.address].filter((part) => part !== '').join(t('listSeparator'))
})

const capital = computed(() => {
  const value = profile.value?.business.capital ?? null
  return value === null ? '' : moneyText(t, value, 'DZD', locale.value)
})

const ownerName = computed(() =>
  [profile.value?.personal.firstName, profile.value?.personal.lastName].filter(Boolean).join(' '),
)

const role = computed(() => {
  const personal = profile.value?.personal
  if (!personal || personal.role === '') {
    return ''
  }
  return personal.role === OTHER_ROLE ? personal.roleOther : t(companyRoleKey(personal.role))
})

const businessTypeLabel = computed(() => {
  switch (profile.value?.businessType) {
    case 'registeredBusiness':
      return t('profileRegisteredBusiness')
    case 'individualActivity':
      return t('profileIndividualActivity')
    default:
      return ''
  }
})
</script>

<template>
  <AppProfileHeader
    :name="name"
    :subtitle="profile?.business.companyName ?? ''"
    :photo="photo"
    square
    :bio="profile?.presence.bio ?? ''"
    :edit-to="editTo"
  >
    <template #chips>
      <AppStatusChip v-if="businessTypeLabel" :label="businessTypeLabel" tone="gold" />
      <AppStatusChip
        :label="verified ? t('verified') : t('homeNotVerified')"
        :tone="verified ? 'success' : 'neutral'"
        :icon="verified ? mdiCheckDecagram : undefined"
      />
    </template>
  </AppProfileHeader>

  <AppSectionCard v-if="profile" :title="t('companyStepBusiness')">
    <template v-if="activities.length">
      <p class="x10-company__label">{{ t('profileActivityAreas') }}</p>
      <div class="d-flex flex-wrap ga-2">
        <AppTag v-for="(activity, index) in activities" :key="index" tone="gold">{{ activity }}</AppTag>
      </div>
    </template>
    <div>
      <AppInfoRow v-if="headquarters" :label="t('profileHeadquarters')" :value="headquarters" />
      <AppInfoRow v-if="profile.business.registrationNumber" :label="t('commercialRegister')" :value="profile.business.registrationNumber" ltr />
      <AppInfoRow v-if="profile.business.nif" :label="t('taxId')" :value="profile.business.nif" ltr />
      <AppInfoRow v-if="profile.business.ns" :label="t('nationalId')" :value="profile.business.ns" ltr />
      <AppInfoRow v-if="capital" :label="t('profileCapital')" :value="capital" />
    </div>
  </AppSectionCard>

  <AppSectionCard v-if="profile && (ownerName || role)" :title="t('paymentAccountHolder')">
    <div>
      <AppInfoRow v-if="ownerName" :label="t('regFullName')" :value="ownerName" />
      <AppInfoRow v-if="role" :label="t('companyRoleTitle')" :value="role" />
    </div>
  </AppSectionCard>

  <AppSectionCard v-if="profile?.presence.marketingPages.length" :title="t('profileCompanyPages')">
    <div>
      <AppLinkRow
        v-for="page in profile.presence.marketingPages"
        :key="page.url"
        :icon="PLATFORM_ICONS[page.platform]"
        :title="platformLabel(t, page.platform)"
        :subtitle="page.accountName || page.url"
        :href="page.url"
      />
    </div>
  </AppSectionCard>

  <AppSectionCard v-if="profile" :title="t('profileContact')">
    <div>
      <AppInfoRow v-if="profile.contact.phone" :label="t('profilePhone')" :value="profile.contact.phone" ltr />
      <AppInfoRow v-if="profile.contact.whatsapp" :label="t('profileWhatsapp')" :value="profile.contact.whatsapp" ltr />
      <AppInfoRow v-if="profile.contact.phone2" :label="t('profileExtraPhone')" :value="profile.contact.phone2" ltr />
      <AppInfoRow v-if="profile.contact.email" :label="t('email')" :value="profile.contact.email" ltr />
      <AppInfoRow v-if="profile.contact.officialEmail" :label="t('profileOfficialEmail')" :value="profile.contact.officialEmail" ltr />
    </div>
  </AppSectionCard>
</template>

<style scoped>
.x10-company__label {
  color: rgb(var(--v-theme-ink-muted));
  font-size: 0.75rem;
  font-weight: 700;
}
</style>
