<script setup lang="ts">
import { mdiDeleteOutline, mdiImageMultipleOutline, mdiLink, mdiPaperclip, mdiPlus, mdiUpload } from '@mdi/js'
import { fieldError } from '~/core/errors/failures'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { useServerFieldErrors } from '~/core/feedback/use-server-field-errors'
import { pickFile } from '~/core/files/pick-file'
import { acceptOf } from '~/core/utils/file-rules'
import { req } from '~/core/utils/text'
import { PORTFOLIO_RULES } from '~/features/freelancer-registration/freelancer.catalog'
import { EXPERIENCE_LABELS } from '~/features/freelancer-registration/freelancer.labels'
import { useFreelancerStore } from '~/features/freelancer-registration/stores/freelancer.store'
import { EXPERIENCE_YEARS } from '~/features/freelancer-registration/types/freelancer.types'
import type { ExperienceYears } from '~/features/freelancer-registration/types/freelancer.types'

const URL_HINT = 'https://'

const freelancer = useFreelancerStore()
const { t } = useI18n()
const { showRegistrationFailure } = useFailureFeedback()
const { serverError, clearServerError, handleFailure } = useServerFieldErrors()

const experienceYears = ref<ExperienceYears | null>(freelancer.registration?.experience.experienceYears ?? null)
const link = ref('')
const linkError = ref<string | null>(null)
const showErrors = ref(false)

const files = computed(() => freelancer.portfolio.filter((item) => item.fileName !== ''))
const links = computed(() => freelancer.portfolio.filter((item) => item.fileName === ''))

const uploadWork = async () => {
  if (freelancer.isLoading) {
    return
  }
  const file = await pickFile({ accept: acceptOf(PORTFOLIO_RULES) })
  if (file) {
    freelancer.addPortfolioItem('', file)
  }
}

const addLink = () => {
  linkError.value = null
  if (link.value.trim() !== '') {
    freelancer.addPortfolioItem(link.value, null)
  }
}

watch(
  () => [freelancer.action, freelancer.status] as const,
  () => {
    if (freelancer.didSucceed('addPortfolio') && freelancer.target === 'link') {
      link.value = ''
      return
    }
    const failure = freelancer.failure
    if (freelancer.status !== 'failure' || !failure) {
      return
    }
    if (freelancer.action === 'saveSection') {
      handleFailure(failure, ['experienceYears'])
    }
    else if (freelancer.action === 'addPortfolio' && freelancer.target === 'link' && fieldError(failure, 'link') !== null) {
      linkError.value = t('urlInvalid')
    }
    else if (freelancer.action === 'addPortfolio' || freelancer.action === 'deletePortfolio') {
      showRegistrationFailure(failure)
    }
  },
)

const submit = () => {
  if (experienceYears.value === null) {
    showErrors.value = true
    return
  }
  freelancer.saveSection({ kind: 'experience', experienceYears: experienceYears.value })
}
</script>

<template>
  <AppStepBody required-note>
    <AppSectionTitle :title="req($t('flExperienceTitle'))" />
    <v-radio-group v-model="experienceYears" hide-details @update:model-value="clearServerError('experienceYears')">
      <v-radio v-for="item in EXPERIENCE_YEARS" :key="item" :value="item">
        <template #label>
          <span class="text-body-medium">{{ $t(EXPERIENCE_LABELS[item]) }}</span>
        </template>
      </v-radio>
    </v-radio-group>
    <p
      v-if="(showErrors && experienceYears === null) || serverError('experienceYears') !== null"
      class="text-body-small text-error"
    >
      {{ serverError('experienceYears') ?? $t('fieldRequired') }}
    </p>
    <AppSectionTitle :title="$t('flPortfolioTitle')" />
    <p class="text-title-small mb-1">{{ $t('flPortfolioUploads') }}</p>
    <p class="text-body-small mb-3">{{ $t('flPortfolioUploadsHint') }}</p>
    <AppEmptyHint v-if="freelancer.portfolio.length === 0" :icon="mdiImageMultipleOutline" :text="$t('portfolioEmpty')" />
    <div class="d-flex flex-column ga-3">
      <AppItemCard v-for="item in files" :key="item.id" :icon="mdiPaperclip" :title="item.fileName">
        <template #trailing>
          <AppLoader v-if="freelancer.isLoadingFor('deletePortfolio', item.id)" small class="ma-3" />
          <v-btn
            v-else
            :icon="mdiDeleteOutline"
            :aria-label="$t('delete')"
            :title="$t('delete')"
            :disabled="freelancer.isLoading"
            variant="text"
            color="on-surface"
            height="40"
            @click="freelancer.deletePortfolioItem(item.id)"
          />
        </template>
      </AppItemCard>
    </div>
    <div>
      <v-btn
        variant="text"
        color="primary"
        height="40"
        class="text-label-medium font-weight-bold mt-2"
        :disabled="freelancer.isLoading"
        @click="uploadWork"
      >
        <template #prepend>
          <AppLoader v-if="freelancer.isLoadingFor('addPortfolio', 'file')" small />
          <v-icon v-else :icon="mdiUpload" />
        </template>
        {{ $t('flPortfolioUploadButton') }}
      </v-btn>
    </div>
    <p class="text-title-small mt-6 mb-1">{{ $t('flPortfolioLinks') }}</p>
    <p class="text-body-small mb-3">{{ $t('flPortfolioLinksHint') }}</p>
    <div class="d-flex flex-column ga-3">
      <AppItemCard v-for="item in links" :key="item.id" :icon="mdiLink" :title="item.link">
        <template #trailing>
          <AppLoader v-if="freelancer.isLoadingFor('deletePortfolio', item.id)" small class="ma-3" />
          <v-btn
            v-else
            :icon="mdiDeleteOutline"
            :aria-label="$t('delete')"
            :title="$t('delete')"
            :disabled="freelancer.isLoading"
            variant="text"
            color="on-surface"
            height="40"
            @click="freelancer.deletePortfolioItem(item.id)"
          />
        </template>
      </AppItemCard>
    </div>
    <div class="d-flex align-start ga-2 mt-3">
      <v-text-field
        v-model="link"
        class="x10-ltr"
        type="url"
        inputmode="url"
        :placeholder="URL_HINT"
        :label="$t('flPortfolioLinkLabel')"
        :error-messages="linkError ?? undefined"
        @update:model-value="linkError = null"
        @keydown.enter.prevent="addLink"
      />
      <v-btn
        variant="tonal"
        color="primary"
        height="56"
        :prepend-icon="mdiPlus"
        :loading="freelancer.isLoadingFor('addPortfolio', 'link')"
        :disabled="freelancer.isLoading || link.trim() === ''"
        @click="addLink"
      >
        {{ $t('add') }}
      </v-btn>
    </div>
    <template #actions>
      <AppStepActions
        show-back
        :loading="freelancer.isLoadingFor('saveSection')"
        @back="freelancer.back()"
        @next="submit"
      />
    </template>
  </AppStepBody>
</template>
