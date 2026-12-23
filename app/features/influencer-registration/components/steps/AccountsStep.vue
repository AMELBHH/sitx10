<script setup lang="ts">
import { mdiAccountPlusOutline, mdiMonitorScreenshot } from '@mdi/js'
import { fieldError } from '~/core/errors/failures'
import type { Failure } from '~/core/errors/failures'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import { pickScreenshot } from '~/core/files/pickers'
import { MAX_SCAN_ATTEMPTS } from '~/core/registration/registration.catalog'
import { PLATFORM_ICONS, platformLabel } from '~/core/registration/registration.labels'
import { isOcrUnavailable, isUnrecognized } from '~/core/registration/scan-errors'
import { ltr, req } from '~/core/utils/text'
import RegistrationAccountCard from '~/features/influencer-registration/components/RegistrationAccountCard.vue'
import RegistrationAccountDetailsForm from '~/features/influencer-registration/components/RegistrationAccountDetailsForm.vue'
import RegistrationOptionalFields from '~/features/influencer-registration/components/RegistrationOptionalFields.vue'
import { needsDetails, withOptionalFields } from '~/features/influencer-registration/registration.access'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'
import type { SocialAccount } from '~/features/influencer-registration/types/registration.types'

const URL_HINT = 'https://instagram.com/...'
const OTHER_URL_HINT = 'https://t.me/...'

const registration = useRegistrationStore()
const { t, locale } = useI18n()
const snackbar = useSnackbar()
const { showRegistrationFailure } = useFailureFeedback()

const url = ref('')
const urlError = ref<string | null>(null)
const showErrors = ref(false)
const attempts = new Map<number, number>()
const asking = shallowRef<SocialAccount | null>(null)
const editing = shallowRef<SocialAccount | null>(null)
const askOpen = ref(false)
const detailsOpen = ref(false)
const bio = ref(registration.registration?.optional.bio ?? '')
const contentTypes = ref<string[]>([...(registration.registration?.optional.contentTypes ?? [])])

const compact = computed(() => new Intl.NumberFormat(`${locale.value}-u-nu-latn`, { notation: 'compact' }))
const adding = computed(() => registration.isLoadingFor('addSocial'))
const saving = computed(() => registration.isLoadingFor('saveSection'))
const missingDetails = computed(() => registration.socialAccounts.some(needsDetails))
const linkable = computed(() => registration.linkablePlatforms)

onMounted(() => {
  registration.loadLinking()
})

const followersText = (account: SocialAccount) =>
  account.followers > 0 ? t('followersCount', { count: ltr(compact.value.format(account.followers)) }) : ''

const busyFor = (account: SocialAccount) =>
  registration.isLoadingFor('deleteSocial', account.id)
  || registration.isLoadingFor('refreshSocial', account.id)
  || registration.isLoadingFor('socialScreenshot', account.id)

const onUrl = (value: string) => {
  url.value = value
  urlError.value = null
}

const add = () => {
  const value = url.value.trim()
  if (value === '') {
    urlError.value = t('fieldRequired')
    return
  }
  registration.addSocialAccount(value)
}

const next = () => {
  if (registration.socialAccounts.length === 0 || missingDetails.value) {
    showErrors.value = true
    return
  }
  const current = registration.registration
  if (current === null) {
    registration.next()
    return
  }
  registration.saveSection(withOptionalFields(current, bio.value, contentTypes.value))
}

const openDetails = (account: SocialAccount) => {
  editing.value = account
  detailsOpen.value = true
}

const uploadScreenshot = async (account: SocialAccount) => {
  const file = await pickScreenshot()
  if (file) {
    await registration.applySocialScreenshot(account.id, file)
  }
}

const askScreenshot = (account: SocialAccount) => {
  asking.value = account
  askOpen.value = true
}

const answer = (screenshot: boolean) => {
  const account = asking.value
  askOpen.value = false
  if (!account) {
    return
  }
  if (screenshot) {
    uploadScreenshot(account)
  }
  else {
    openDetails(account)
  }
}

const onScreenshotFailed = (failure: Failure) => {
  const account = registration.socialAccounts.find((item) => item.id === registration.target) ?? null
  if (account && isOcrUnavailable(failure)) {
    snackbar.showError(t('ocrUnavailable'))
    openDetails(account)
    return
  }
  if (account && isUnrecognized(failure)) {
    const count = (attempts.get(account.id) ?? 0) + 1
    attempts.set(account.id, count)
    if (count < MAX_SCAN_ATTEMPTS) {
      snackbar.showError(t('screenshotUnrecognizedRetry', { attempt: count, max: MAX_SCAN_ATTEMPTS }))
    }
    else {
      attempts.delete(account.id)
      snackbar.showError(t('screenshotManualAfterTries'))
      openDetails(account)
    }
    return
  }
  showRegistrationFailure(failure)
}

watch(
  () => [registration.action, registration.status] as const,
  () => {
    const failure = registration.failure
    if (registration.didSucceed('socialScreenshot')) {
      if (typeof registration.target === 'number') {
        attempts.delete(registration.target)
      }
      snackbar.showSuccess(t('screenshotApplied'))
      return
    }
    if (registration.didFail('socialScreenshot') && failure) {
      onScreenshotFailed(failure)
      return
    }
    if (registration.didSucceed('addSocial')) {
      url.value = ''
      urlError.value = null
      const added = registration.socialAccounts.at(-1)
      if (added && needsDetails(added)) {
        askScreenshot(added)
      }
      return
    }
    if (registration.didFail('addSocial') && failure) {
      const field = fieldError(failure, 'url')
      if (failure.code === 'link_required') {
        urlError.value = t('regSocialLinkRequired')
        registration.loadLinking()
      }
      else if (field !== null) {
        urlError.value = field === 'duplicate' ? t('regSocialDuplicate') : t('urlInvalid')
      }
      else {
        showRegistrationFailure(failure)
      }
      return
    }
    if (
      (registration.didFail('refreshSocial')
        || registration.didFail('deleteSocial')
        || registration.didFail('linkSocial')
        || registration.didFail('saveSection'))
      && failure
    ) {
      showRegistrationFailure(failure)
    }
  },
)
</script>

<template>
  <AppStepBody required-note>
    <AppSectionTitle :title="req($t('regSocialTitle'))" :subtitle="$t('regSocialAutoHint')" />
    <div v-if="linkable.length" class="mb-6">
      <p class="text-title-small ma-0">{{ $t('regSocialLinkTitle') }}</p>
      <p class="text-body-small mt-1 mb-3">{{ $t('regSocialLinkHint') }}</p>
      <div class="d-flex flex-wrap ga-2">
        <v-btn
          v-for="platform in linkable"
          :key="platform"
          variant="tonal"
          :prepend-icon="PLATFORM_ICONS[platform]"
          :disabled="registration.isLoading"
          @click="registration.linkSocialAccount(platform, locale)"
        >
          <AppLoader v-if="registration.isLoadingFor('linkSocial', platform)" small />
          <span v-else>{{ $t('regSocialLinkWith', { platform: platformLabel($t, platform) }) }}</span>
        </v-btn>
      </div>
      <p v-if="linkable.includes('instagram')" class="text-body-small mt-2 mb-0">{{ $t('regSocialInstagramPro') }}</p>
    </div>
    <div class="d-flex align-start ga-2">
      <v-text-field
        class="x10-ltr flex-grow-1"
        type="url"
        :model-value="url"
        :label="linkable.length ? $t('regSocialOtherUrlLabel') : $t('regSocialUrlLabel')"
        :placeholder="linkable.length ? OTHER_URL_HINT : URL_HINT"
        :error-messages="urlError ?? undefined"
        @update:model-value="onUrl"
        @keydown.enter.prevent="add"
      />
      <v-btn class="px-6" :disabled="registration.isLoading" @click="add">
        <AppLoader v-if="adding" small color="on-secondary" />
        <span v-else>{{ $t('regSocialSubmit') }}</span>
      </v-btn>
    </div>
    <div class="mt-6">
      <AppEmptyHint v-if="registration.socialAccounts.length === 0" :icon="mdiAccountPlusOutline" :text="$t('socialAccountsEmpty')" />
      <div v-else class="d-flex flex-column ga-3">
        <RegistrationAccountCard
          v-for="account in registration.socialAccounts"
          :key="account.id"
          :account="account"
          :followers-text="followersText(account)"
          :busy="busyFor(account)"
          :enabled="!registration.isLoading"
          :highlight-missing="showErrors && needsDetails(account)"
          @details="openDetails(account)"
          @refresh="registration.refreshSocialAccount(account.id)"
          @delete="registration.deleteSocialAccount(account.id)"
        />
      </div>
    </div>
    <p v-if="showErrors && registration.socialAccounts.length === 0" class="text-body-small text-error mt-3 mb-0">
      {{ $t('socialAccountsEmpty') }}
    </p>
    <p v-if="showErrors && missingDetails" class="text-body-small text-error mt-3 mb-0">{{ $t('regSocialNeedsDetails') }}</p>
    <RegistrationOptionalFields v-model:bio="bio" v-model:content-types="contentTypes" />
    <div class="mt-6" />
    <v-bottom-sheet v-model="askOpen">
      <v-card rounded="t-xxl" :border="false">
        <div class="x10-drag-handle mx-auto my-3" />
        <div v-if="asking" class="px-6 pb-6 d-flex flex-column">
          <p class="text-title-medium ma-0">{{ platformLabel($t, asking.platform) }}</p>
          <p class="text-body-small mt-2 mb-6">{{ $t('socialScreenshotHint') }}</p>
          <AppPrimaryButton :label="$t('socialScreenshotButton')" :icon="mdiMonitorScreenshot" @click="answer(true)" />
          <v-btn
            class="mt-2 text-label-medium font-weight-bold"
            variant="text"
            color="primary"
            height="40"
            @click="answer(false)"
          >
            {{ $t('finManualEntry') }}
          </v-btn>
        </div>
      </v-card>
    </v-bottom-sheet>
    <AppFormSheet v-model="detailsOpen">
      <RegistrationAccountDetailsForm
        v-if="detailsOpen && editing"
        :key="editing.id"
        :account="editing"
        @done="detailsOpen = false"
      />
    </AppFormSheet>
    <template #actions>
      <AppStepActions show-back :next-label="$t('next')" :loading="saving" @back="registration.back()" @next="next" />
    </template>
  </AppStepBody>
</template>
