<script setup lang="ts">
import { mdiDeleteOutline, mdiMonitorScreenshot, mdiPlus } from '@mdi/js'
import type { Failure } from '~/core/errors/failures'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { useServerFieldErrors } from '~/core/feedback/use-server-field-errors'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import { pickScreenshot } from '~/core/files/pickers'
import { MAX_SCAN_ATTEMPTS } from '~/core/registration/registration.catalog'
import { PLATFORM_ICONS, platformLabel } from '~/core/registration/registration.labels'
import { isOcrUnavailable, isUnrecognized } from '~/core/registration/scan-errors'
import { ltr, req } from '~/core/utils/text'
import { useRules } from '~/core/validation/rules'
import { MAX_MARKETING_PAGES, maxActivities, OTHER_ACTIVITY, SECTORS } from '~/features/company/company.catalog'
import { activityAreaKey, activitySectorKey } from '~/features/company/company.labels'
import CompanySectorTile from '~/features/company/components/CompanySectorTile.vue'
import { guessPage, isPageUrl, LINK_ONLY, normalizeUrl, withDetails } from '~/features/company/marketing-pages'
import { useCompanyStore } from '~/features/company/stores/company.store'
import type { MarketingPage } from '~/features/company/types/company.types'

const FIELDS = ['bio', 'activityAreas', 'activityOther', 'marketingPages'] as const
const URL_HINT = 'https://instagram.com/...'

const company = useCompanyStore()
const rules = useRules()
const { t, locale } = useI18n()
const snackbar = useSnackbar()
const { showRegistrationFailure } = useFailureFeedback()
const { serverError, clearServerError, handleFailure } = useServerFieldErrors()

const presence = company.profile?.presence
const form = useTemplateRef('form')
const bio = ref(presence?.bio ?? '')
const activityOther = ref(presence?.activityOther ?? '')
const url = ref('')
const areas = ref<string[]>([...(presence?.activityAreas ?? [])])
const pages = shallowRef<readonly MarketingPage[]>([...(presence?.marketingPages ?? [])])
const composing = ref(pages.value.length === 0)
const urlError = ref<string | null>(null)
const readingUrl = ref<string | null>(null)
const showErrors = ref(false)
const attempts = new Map<string, number>()

const max = computed(() => maxActivities(company.businessType ?? 'individualActivity'))
const photoUrl = computed(() => company.profile?.profileImageUrl ?? null)
const photoKey = computed(() =>
  photoUrl.value === null ? undefined : `${photoUrl.value}#${company.profile?.updatedAt?.getTime() ?? ''}`,
)
const areasError = computed(
  () => serverError('activityAreas') ?? (showErrors.value && areas.value.length === 0 ? t('fieldRequired') : null),
)
const compact = computed(() => new Intl.NumberFormat(`${locale.value}-u-nu-latn`, { notation: 'compact' }))
const reading = computed(() => company.isLoadingFor('readMarketing'))
const canAdd = computed(() => pages.value.length < MAX_MARKETING_PAGES)
const hasScreenshots = computed(() => pages.value.some((page) => !LINK_ONLY.includes(page.platform)))

const sectorTitle = (sector: string) => t(activitySectorKey(sector))

const pageTitle = (page: MarketingPage) => (page.accountName !== '' ? page.accountName : platformLabel(t, page.platform))

const pageSubtitle = (page: MarketingPage) =>
  [
    page.accountName !== '' ? platformLabel(t, page.platform) : ltr(page.url),
    ...((page.followers ?? 0) > 0 ? [t('followersCount', { count: ltr(compact.value.format(page.followers ?? 0)) })] : []),
  ].join(' · ')

const setAreas = (value: string[]) => {
  areas.value = value
  clearServerError('activityAreas')
}

const removeArea = (area: string) => setAreas(areas.value.filter((item) => item !== area))

const onUrl = (value: string) => {
  url.value = value
  urlError.value = null
}

const addPage = () => {
  const value = normalizeUrl(url.value)
  let added = false
  if (value === '') {
    urlError.value = t('fieldRequired')
  }
  else if (!isPageUrl(value)) {
    urlError.value = t('urlInvalid')
  }
  else if (pages.value.some((page) => page.url === value)) {
    urlError.value = t('regSocialDuplicate')
  }
  else if (pages.value.length >= MAX_MARKETING_PAGES) {
    urlError.value = t('companyPagesLimit', { max: MAX_MARKETING_PAGES })
  }
  else {
    urlError.value = null
    pages.value = [...pages.value, guessPage(value)]
    url.value = ''
    composing.value = false
    added = true
  }
  clearServerError('marketingPages')
  return added
}

const removePage = (page: MarketingPage) => {
  pages.value = pages.value.filter((item) => item.url !== page.url)
  if (pages.value.length === 0) {
    composing.value = true
  }
}

const readScreenshot = async (page: MarketingPage) => {
  const file = await pickScreenshot()
  if (!file) {
    return
  }
  readingUrl.value = page.url
  await company.readMarketingScreenshot(file, page.url)
}

const onRead = () => {
  const read = company.readPage
  const pageUrl = readingUrl.value
  readingUrl.value = null
  if (!read || pageUrl === null) {
    return
  }
  attempts.delete(pageUrl)
  pages.value = pages.value.map((page) =>
    page.url === pageUrl ? withDetails(page, { accountName: read.accountName === '' ? null : read.accountName, followers: read.followers }) : page,
  )
  snackbar.showSuccess(t('screenshotApplied'))
}

const onReadFailed = (failure: Failure) => {
  const pageUrl = readingUrl.value
  readingUrl.value = null
  if (isOcrUnavailable(failure)) {
    snackbar.showError(t('ocrUnavailable'))
    return
  }
  if (pageUrl !== null && isUnrecognized(failure)) {
    const count = (attempts.get(pageUrl) ?? 0) + 1
    if (count < MAX_SCAN_ATTEMPTS) {
      attempts.set(pageUrl, count)
      snackbar.showError(t('screenshotUnrecognizedRetry', { attempt: count, max: MAX_SCAN_ATTEMPTS }))
    }
    else {
      attempts.delete(pageUrl)
      snackbar.showError(t('screenshotUnrecognized'))
    }
    return
  }
  showRegistrationFailure(failure)
}

watch(
  () => [company.action, company.status] as const,
  () => {
    if (company.didSucceed('readMarketing')) {
      onRead()
      return
    }
    const failure = company.failure
    if (!failure || company.status !== 'failure') {
      return
    }
    if (company.action === 'saveSection') {
      handleFailure(failure, FIELDS)
    }
    else if (company.action === 'readMarketing') {
      onReadFailed(failure)
    }
    else if (company.action === 'uploadPhoto' || company.action === 'deletePhoto') {
      showRegistrationFailure(failure)
    }
  },
)

const submit = async () => {
  const result = await form.value?.validate()
  if (!result?.valid || areas.value.length === 0 || photoUrl.value === null) {
    showErrors.value = true
    return
  }
  if (url.value.trim() !== '' && !addPage()) {
    return
  }
  company.saveSection({
    kind: 'presence',
    bio: bio.value,
    activityAreas: areas.value,
    activityOther: activityOther.value,
    marketingPages: pages.value,
  })
}
</script>

<template>
  <v-form ref="form" validate-on="submit" class="fill-height" @submit.prevent="submit">
    <AppStepBody required-note>
      <AppPhotoPicker
        class="mt-4"
        :url="photoUrl"
        :cache-key="photoKey"
        :busy="company.isLoadingFor('uploadPhoto') || company.isLoadingFor('deletePhoto')"
        :show-error="showErrors"
        :subtitle="req($t('companyPhotoSubtitle'))"
        @picked="(file: File) => company.uploadPhoto(file)"
        @remove="company.deletePhoto()"
      />
      <AppSectionTitle :title="req($t('companyActivitiesTitle'))" :subtitle="$t('companyActivitiesMax', { max })">
        <template #trailing>
          <span class="text-label-medium">{{ `${areas.length}/${max}` }}</span>
        </template>
      </AppSectionTitle>
      <div v-if="areas.length > 0" class="d-flex flex-wrap ga-2">
        <v-chip
          v-for="area in areas"
          :key="area"
          :text="$t(activityAreaKey(area))"
          color="surface-high"
          variant="flat"
          class="text-label-medium x10-chip"
          closable
          :close-label="$t('delete')"
          @click:close="removeArea(area)"
        />
      </div>
      <p v-if="areasError !== null" class="text-body-small text-error pt-2">{{ areasError }}</p>
      <div class="mt-2">
        <CompanySectorTile
          v-for="(sectorAreas, sector) in SECTORS"
          :key="sector"
          :model-value="areas"
          :title="sectorTitle(sector)"
          :areas="sectorAreas"
          :max="max"
          @update:model-value="setAreas"
        />
      </div>
      <v-text-field
        v-if="areas.includes(OTHER_ACTIVITY)"
        v-model="activityOther"
        class="mt-4"
        :label="req($t('companyActivityOtherHint'))"
        :rules="[rules.required]"
        :error-messages="serverError('activityOther') ?? undefined"
        @update:model-value="clearServerError('activityOther')"
      />
      <AppSectionTitle :title="$t('companyPagesTitle')" :subtitle="$t('companyPagesHint')" />
      <div v-if="pages.length > 0" class="d-flex flex-column ga-3 mb-3">
        <AppItemCard
          v-for="page in pages"
          :key="page.url"
          :icon="PLATFORM_ICONS[page.platform]"
          :title="pageTitle(page)"
          :subtitle="pageSubtitle(page)"
        >
          <template #trailing>
            <AppLoader v-if="readingUrl === page.url && reading" small class="ma-3" />
            <div v-else class="d-flex">
              <v-btn
                v-if="!LINK_ONLY.includes(page.platform)"
                :icon="mdiMonitorScreenshot"
                :aria-label="$t('companyPageScreenshot')"
                :title="$t('companyPageScreenshot')"
                :disabled="company.isLoading"
                variant="text"
                color="on-surface"
                height="40"
                @click="readScreenshot(page)"
              />
              <v-btn
                :icon="mdiDeleteOutline"
                :aria-label="$t('delete')"
                :title="$t('delete')"
                :disabled="company.isLoading"
                variant="text"
                color="on-surface"
                height="40"
                @click="removePage(page)"
              />
            </div>
          </template>
        </AppItemCard>
      </div>
      <p v-if="hasScreenshots" class="text-body-small mb-3">{{ $t('companyPageScreenshotHint') }}</p>
      <div v-if="composing && canAdd" class="d-flex align-start ga-2">
        <v-text-field
          class="x10-ltr flex-grow-1"
          type="url"
          :model-value="url"
          :label="$t('accountUrl')"
          :placeholder="URL_HINT"
          :error-messages="urlError ?? serverError('marketingPages') ?? undefined"
          @update:model-value="onUrl"
          @keydown.enter.prevent="addPage"
        />
        <v-btn class="px-6" @click="addPage">{{ $t('regSocialSubmit') }}</v-btn>
      </div>
      <div v-else-if="canAdd">
        <v-btn
          variant="text"
          color="primary"
          height="40"
          class="text-label-medium font-weight-bold"
          :prepend-icon="mdiPlus"
          @click="composing = true"
        >
          {{ $t('companyAddPage') }}
        </v-btn>
      </div>
      <v-textarea
        v-model="bio"
        class="mt-4"
        :label="$t('companyBioOptional')"
        :placeholder="$t('companyBioHint')"
        rows="3"
        max-rows="6"
        auto-grow
        counter="1000"
        maxlength="1000"
        :error-messages="serverError('bio') ?? undefined"
        @update:model-value="clearServerError('bio')"
      />
      <template #actions>
        <AppStepActions show-back :loading="company.isLoadingFor('saveSection')" @back="company.back()" @next="submit" />
      </template>
    </AppStepBody>
  </v-form>
</template>

<style scoped>
.x10-chip {
  border: 1px solid rgb(var(--v-theme-border));
}
</style>
