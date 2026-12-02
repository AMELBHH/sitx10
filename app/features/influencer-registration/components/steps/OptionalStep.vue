<script setup lang="ts">
import { mdiChartLine, mdiClockOutline, mdiPlus } from '@mdi/js'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import { pickFiles } from '~/core/files/pick-file'
import { PLATFORM_ICONS, platformLabel } from '~/core/registration/registration.labels'
import type { SocialPlatform } from '~/core/registration/registration.types'
import { percentOf, percentText } from '~/core/utils/percent'
import RegistrationAudienceGuide from '~/features/influencer-registration/components/RegistrationAudienceGuide.vue'
import RegistrationCountryCard from '~/features/influencer-registration/components/RegistrationCountryCard.vue'
import RegistrationCountryPicker from '~/features/influencer-registration/components/RegistrationCountryPicker.vue'
import RegistrationOptionalHeader from '~/features/influencer-registration/components/RegistrationOptionalHeader.vue'
import RegistrationPortfolio from '~/features/influencer-registration/components/RegistrationPortfolio.vue'
import { filledGroups, unbalancedGroups } from '~/features/influencer-registration/registration.access'
import {
  AD_CONTENT_TYPES,
  AUDIENCE_AGES,
  AUDIENCE_CONTENT,
  AUDIENCE_DOCUMENT_EXTENSIONS,
  AUDIENCE_DOCUMENT_PLATFORMS,
  AUDIENCE_GENDERS,
  AUDIENCE_LANGUAGES,
  AUDIENCE_PLATFORMS,
  AUDIENCE_REGIONS,
  DEFAULT_COUNTRY,
  MAX_AD_CONTENT_TYPES,
  MAX_TOP_PLATFORMS,
  totals100,
  WEEK_DAYS,
} from '~/features/influencer-registration/registration.catalog'
import {
  adContentTypeLabel,
  ageLabel,
  audienceContentLabel,
  audienceLanguageLabel,
  dayLabel,
  genderLabel,
} from '~/features/influencer-registration/registration.labels'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'
import type { Audience, Shares } from '~/features/influencer-registration/types/registration.types'

type DocumentPlatform = (typeof AUDIENCE_DOCUMENT_PLATFORMS)[number]
type CountryRow = { readonly id: number; readonly country: string; percent: string; regions: Record<string, string> }

const props = withDefaults(defineProps<{ inWizard?: boolean }>(), { inWizard: true })

const registration = useRegistrationStore()
const { t } = useI18n()
const snackbar = useSnackbar()
const { showRegistrationFailure } = useFailureFeedback()

const toTexts = (keys: readonly string[], values: Shares): Record<string, string> =>
  Object.fromEntries(keys.map((key) => [key, (values[key] ?? 0) > 0 ? percentText(values[key]!) : '']))

const toValues = (texts: Record<string, string>): Shares =>
  Object.fromEntries(Object.entries(texts).flatMap(([key, text]) => (percentOf(text) > 0 ? [[key, percentOf(text)]] : [])))

let nextId = 0
const rowOf = (country: string, percent: number, regions: Shares): CountryRow => ({
  id: nextId++,
  country,
  percent: percent > 0 ? percentText(percent) : '',
  regions: toTexts(AUDIENCE_REGIONS, regions),
})

const current = registration.registration
const optional = current?.optional
const audience = optional?.audience

const bio = ref(optional?.bio ?? '')
const countries = ref<CountryRow[]>(
  audience && audience.countries.length > 0
    ? audience.countries.map((share) => rowOf(share.country, share.percent, share.regions))
    : [rowOf(current?.country || DEFAULT_COUNTRY, 100, {})],
)
const gender = ref(toTexts(AUDIENCE_GENDERS, audience?.gender ?? {}))
const ages = ref(toTexts(AUDIENCE_AGES, audience?.ages ?? {}))
const languages = ref(toTexts(AUDIENCE_LANGUAGES, audience?.languages ?? {}))
const topPlatforms = ref<string[]>([...(audience?.topPlatforms ?? [])])
const days = ref<string[]>([...(audience?.activityDays ?? [])])
const fromHour = ref(audience?.fromHour ?? '')
const toHour = ref(audience?.toHour ?? '')
const engagement = ref<string[]>([...(audience?.contentEngagement ?? [])])
const contentTypes = ref<string[]>([...(optional?.contentTypes ?? [])])
const showErrors = ref(false)
const platformSheet = ref(false)
const guideOpen = ref(false)
const countryPicker = ref(false)
const scanPlatform = ref<DocumentPlatform>('instagram')

const built = computed<Audience>(() => ({
  countries: countries.value
    .filter((row) => percentOf(row.percent) > 0)
    .map((row) => ({ country: row.country, percent: percentOf(row.percent), regions: toValues(row.regions) })),
  gender: toValues(gender.value),
  ages: toValues(ages.value),
  languages: toValues(languages.value),
  topPlatforms: topPlatforms.value,
  activityDays: days.value,
  fromHour: fromHour.value,
  toHour: toHour.value,
  contentEngagement: engagement.value,
}))
const countriesTotal = computed(() => countries.value.reduce((sum, row) => sum + percentOf(row.percent), 0))
const countriesBalanced = computed(() =>
  totals100(Object.fromEntries(built.value.countries.map((share) => [share.country, share.percent]))),
)
const scanning = computed(() => registration.isLoadingFor('scanAudience'))
const saving = computed(() => registration.isLoadingFor('saveSection'))

const labels = {
  gender: (id: string) => genderLabel(t, id),
  age: (id: string) => ageLabel(t, id),
  language: (id: string) => audienceLanguageLabel(t, id),
  platform: (id: string) => platformLabel(t, id as SocialPlatform),
  day: (id: string) => dayLabel(t, id),
  content: (id: string) => audienceContentLabel(t, id),
  adContent: (id: string) => adContentTypeLabel(t, id),
}

const save = () => {
  if (unbalancedGroups(built.value).length > 0) {
    showErrors.value = true
    return
  }
  registration.saveSection({ kind: 'optional', bio: bio.value, audience: built.value, contentTypes: contentTypes.value }, props.inWizard)
}

const choosePlatform = (platform: DocumentPlatform) => {
  scanPlatform.value = platform
  platformSheet.value = false
  guideOpen.value = true
}

const pickDocuments = async () => {
  const extensions = AUDIENCE_DOCUMENT_EXTENSIONS[scanPlatform.value]
  const files = await pickFiles({ accept: extensions.map((extension) => `.${extension}`).join(',') })
  if (files.length > 0) {
    await registration.scanAudience(files)
  }
}

const setGroup = (target: Ref<Record<string, string>>, values: Shares) => {
  if (Object.keys(values).length === 0) {
    return
  }
  target.value = Object.fromEntries(
    Object.keys(target.value).map((key) => [key, (values[key] ?? 0) > 0 ? percentText(values[key]!) : '']),
  )
}

const applyScan = (scan: Audience) => {
  if (scan.countries.length > 0) {
    countries.value = scan.countries.map((share) => rowOf(share.country, share.percent, share.regions))
  }
  setGroup(gender, scan.gender)
  setGroup(ages, scan.ages)
  setGroup(languages, scan.languages)
  if (scan.contentEngagement.length > 0) {
    engagement.value = [...scan.contentEngagement]
  }
  if (scan.activityDays.length > 0) {
    days.value = [...scan.activityDays]
  }
  if (scan.fromHour !== '' && scan.toHour !== '') {
    fromHour.value = scan.fromHour
    toHour.value = scan.toHour
  }
}

const addCountry = (code: string) => {
  countries.value = [...countries.value, rowOf(code, 0, {})]
}

const removeCountry = (id: number) => {
  countries.value = countries.value.filter((row) => row.id !== id)
}

watch(
  () => [registration.action, registration.status] as const,
  () => {
    const failure = registration.failure
    if (registration.didSucceed('scanAudience')) {
      const scan = registration.scannedAudience
      if (scan) {
        applyScan(scan)
        const filled = filledGroups(scan) + (scan.activityDays.length > 0 ? 1 : 0) + (scan.fromHour !== '' ? 1 : 0)
        snackbar.showSuccess(t('audScanDone', { count: filled }))
      }
      return
    }
    if (registration.didFail('scanAudience') && failure) {
      showRegistrationFailure(failure)
      return
    }
    if (registration.didFail('saveSection') && failure) {
      if (failure.kind === 'validation' && failure.details.audience !== undefined) {
        showErrors.value = true
      }
      showRegistrationFailure(failure)
    }
    else if (!props.inWizard && registration.didSucceed('saveSection')) {
      snackbar.showInfo(t('regSaved'))
    }
  },
)
</script>

<template>
  <AppStepBody>
    <div class="x10-optional-banner d-flex align-center ga-3 pa-4 rounded-lg">
      <v-icon :icon="mdiClockOutline" color="accent" />
      <p class="text-body-small ma-0">{{ $t('regOptionalHint') }}</p>
    </div>
    <RegistrationOptionalHeader :title="$t('regBioOptional')" />
    <v-textarea
      v-model="bio"
      class="mt-3"
      :label="$t('regBio')"
      :placeholder="$t('bioHint')"
      rows="3"
      max-rows="5"
      auto-grow
    />
    <RegistrationOptionalHeader :title="$t('regAudienceTitle')" />
    <p class="text-body-small mt-3 mb-2">{{ $t('audScanHint') }}</p>
    <v-btn block variant="outlined" color="primary" :disabled="registration.isLoading" @click="platformSheet = true">
      <template #prepend>
        <AppLoader v-if="scanning" small />
        <v-icon v-else :icon="mdiChartLine" />
      </template>
      {{ $t('audScanTitle') }}
    </v-btn>
    <AppSectionTitle :title="$t('audCountries')">
      <template #trailing>
        <AppTotalBadge :total="countriesTotal" />
      </template>
    </AppSectionTitle>
    <RegistrationCountryCard
      v-for="row in countries"
      :key="row.id"
      v-model:percent="row.percent"
      v-model:regions="row.regions"
      :country="row.country"
      :show-errors="showErrors"
      :removable="countries.length > 1"
      @remove="removeCountry(row.id)"
    />
    <p v-if="showErrors && !countriesBalanced" class="text-body-small text-error ma-0">{{ $t('audienceMustTotal') }}</p>
    <div>
      <v-btn
        variant="text"
        color="primary"
        height="40"
        class="text-label-medium font-weight-bold"
        :prepend-icon="mdiPlus"
        @click="countryPicker = true"
      >
        {{ $t('audAddCountry') }}
      </v-btn>
    </div>
    <AppPercentGroup v-model="gender" :title="$t('audGender')" :keys="AUDIENCE_GENDERS" :label-of="labels.gender" :show-error="showErrors" />
    <AppPercentGroup v-model="ages" :title="$t('audAges')" :keys="AUDIENCE_AGES" :label-of="labels.age" :show-error="showErrors" />
    <AppPercentGroup
      v-model="languages"
      :title="$t('audLanguages')"
      :keys="AUDIENCE_LANGUAGES"
      :label-of="labels.language"
      :columns="2"
      :show-error="showErrors"
    />
    <AppSectionTitle :title="$t('audTopPlatforms')" :subtitle="$t('audTopPlatformsHint')" />
    <AppRankedPicker v-model="topPlatforms" :options="AUDIENCE_PLATFORMS" :max="MAX_TOP_PLATFORMS" :label-of="labels.platform" />
    <AppSectionTitle :title="$t('audActivity')" />
    <p class="text-label-large ma-0 mb-2">{{ $t('audPeakDays') }}</p>
    <AppChoiceWrap v-model="days" :options="WEEK_DAYS" :label-of="labels.day" />
    <p class="text-label-large mt-3 mb-2">{{ $t('audPeakHours') }}</p>
    <div class="d-flex ga-3">
      <AppTimeButton v-model="fromHour" class="flex-grow-1 x10-half" :prefix="$t('audFrom')" />
      <AppTimeButton v-model="toHour" class="flex-grow-1 x10-half" :prefix="$t('audTo')" />
    </div>
    <AppSectionTitle :title="$t('audContent')" :subtitle="$t('audContentRankHint')" />
    <AppRankedPicker v-model="engagement" :options="AUDIENCE_CONTENT" :label-of="labels.content" />
    <RegistrationOptionalHeader :title="$t('regContentTypesTitle')" />
    <p class="text-body-small mt-2 mb-0">{{ $t('chooseUpTo', { count: MAX_AD_CONTENT_TYPES }) }}</p>
    <AppUpgradeLink class="ma-0" />
    <AppRankedPicker
      v-model="contentTypes"
      class="mt-3"
      :options="AD_CONTENT_TYPES"
      :max="MAX_AD_CONTENT_TYPES"
      :label-of="labels.adContent"
    />
    <RegistrationOptionalHeader :title="$t('regPortfolioTitle')" />
    <RegistrationPortfolio />
    <div class="mt-6" />
    <v-bottom-sheet v-model="platformSheet">
      <v-card rounded="t-xxl" :border="false">
        <div class="x10-drag-handle mx-auto mt-3" />
        <v-list bg-color="surface" class="pt-2 pb-4">
          <v-list-subheader class="text-title-medium">{{ $t('audScanPlatform') }}</v-list-subheader>
          <v-list-item
            v-for="id in AUDIENCE_DOCUMENT_PLATFORMS"
            :key="id"
            :prepend-icon="PLATFORM_ICONS[id]"
            :title="platformLabel($t, id)"
            @click="choosePlatform(id)"
          />
        </v-list>
      </v-card>
    </v-bottom-sheet>
    <RegistrationAudienceGuide v-model="guideOpen" :platform="scanPlatform" @pick="pickDocuments" />
    <RegistrationCountryPicker v-model="countryPicker" :exclude="countries.map((row) => row.country)" @pick="addCountry" />
    <template #actions>
      <AppStepActions
        v-if="inWizard"
        show-back
        show-skip
        :skip-label="$t('regSkipOptional')"
        :loading="saving"
        @back="registration.back()"
        @next="save"
        @skip="registration.next()"
      />
      <AppPrimaryButton v-else :label="$t('save')" :loading="saving" @click="save" />
    </template>
  </AppStepBody>
</template>

<style scoped>
.x10-optional-banner {
  background-color: color-mix(in srgb, rgb(var(--v-theme-accent)) 12%, transparent);
  border: 1px solid color-mix(in srgb, rgb(var(--v-theme-accent)) 40%, transparent);
}

.x10-half {
  flex-basis: 0;
  min-width: 0;
}
</style>
