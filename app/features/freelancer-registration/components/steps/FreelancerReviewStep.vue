<script setup lang="ts">
import { mdiAlertCircleOutline, mdiClipboardCheckOutline } from '@mdi/js'
import { countryName } from '~/core/catalog/countries'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { institutionLabel } from '~/core/registration/registration.labels'
import { percentText } from '~/core/utils/percent'
import { ltr, req } from '~/core/utils/text'
import { wilayaLabel } from '~/features/company/wilayas'
import { IDENTITY_DOCUMENTS } from '~/features/freelancer-registration/freelancer.catalog'
import {
  EXPERIENCE_LABELS,
  freelancerDocumentLabel,
  PROVIDER_TYPE_LABELS,
  SOCIAL_LINK_LABELS,
} from '~/features/freelancer-registration/freelancer.labels'
import { submitMissingFrom } from '~/features/freelancer-registration/freelancer.review'
import { regionLabel } from '~/features/influencer-registration/registration.labels'
import type { SubmitMissing } from '~/features/freelancer-registration/freelancer.review'
import { useFreelanceDomains } from '~/features/freelancer-registration/stores/freelance-domains.store'
import { useFreelancerStore } from '~/features/freelancer-registration/stores/freelancer.store'
import { SOCIAL_LINK_PLATFORMS } from '~/features/freelancer-registration/types/freelancer.types'
import type { FreelancerRegistration, FreelancerStep } from '~/features/freelancer-registration/types/freelancer.types'

type Row = readonly [string, string]
type Section = { readonly step: FreelancerStep; readonly title: string; readonly rows: readonly Row[] }

const freelancer = useFreelancerStore()
const catalog = useFreelanceDomains()
onMounted(() => {
  catalog.load()
})
const { t, locale } = useI18n()
const { showRegistrationFailure } = useFailureFeedback()

const consents = freelancer.registration?.consents
const acceptedPrivacy = ref(consents?.acceptedPrivacy ?? false)
const acceptedTerms = ref(consents?.acceptedTerms ?? false)
const showErrors = ref(false)
const missing = shallowRef<readonly SubmitMissing[]>([])

const allAccepted = computed(() => acceptedPrivacy.value && acceptedTerms.value)
const language = computed(() => locale.value.slice(0, 2))
const separator = computed(() => t('listSeparator'))

const join = (items: readonly string[]) => items.join(separator.value)
const formatDate = (date: Date) => new Intl.DateTimeFormat(locale.value, { year: 'numeric', month: 'short', day: 'numeric' }).format(date)
const percent = (value: number) => ltr(`${percentText(value)}%`)
const answer = (value: boolean | null) => (value === null ? '' : t(value ? 'yes' : 'no'))

const buildSections = (current: FreelancerRegistration): Section[] => {
  const { type, personal, specialties, experience, scope, contact } = current
  const uploads = freelancer.portfolio.filter((item) => item.fileName !== '').length
  const links = freelancer.portfolio.length - uploads
  return [
    {
      step: 'type',
      title: t('flStepType'),
      rows: [[t('flStepType'), type.providerType === null ? '' : t(PROVIDER_TYPE_LABELS[type.providerType])]],
    },
    {
      step: 'personal',
      title: t('flStepPersonal'),
      rows: [
        [t('regIdentityDocument'), join(IDENTITY_DOCUMENTS.filter((item) => freelancer.documentOf(item) !== null).map((item) => t(freelancerDocumentLabel(item))))],
        [t('firstName'), personal.firstName],
        [t('lastName'), personal.lastName],
        [t('dateOfBirth'), personal.birthDate === null ? '' : formatDate(personal.birthDate)],
        [t('flNationalId'), ltr(personal.nationalId)],
        [t('birthPlace'), personal.birthPlace],
        [t('flLegalQuestion'), answer(personal.hasLegalDocument)],
        ...(personal.hasLegalDocument === true
          ? [
              [t('wilaya'), personal.wilaya === '' ? '' : wilayaLabel(personal.wilaya, locale.value)] as const,
              [t('address'), personal.address] as const,
            ]
          : []),
        [t('flPhotoTitle'), current.profileImageUrl === null ? '' : t('documentUploaded')],
      ],
    },
    {
      step: 'specialties',
      title: t('flStepSpecialties'),
      rows: specialties.domains.map(
        (item) => [catalog.domainLabel(item.domain), join(item.branches.map((code) => catalog.branchLabel(item.domain, code)))] as const,
      ),
    },
    {
      step: 'experience',
      title: t('flStepExperience'),
      rows: [
        [t('flExperienceTitle'), experience.experienceYears === null ? '' : t(EXPERIENCE_LABELS[experience.experienceYears])],
        [t('flPortfolioUploads'), uploads === 0 ? '' : String(uploads)],
        [t('flPortfolioLinks'), links === 0 ? '' : String(links)],
      ],
    },
    {
      step: 'scope',
      title: t('flStepScope'),
      rows: [
        ...scope.countries.map(
          (share) =>
            [
              `${countryName(share.country, language.value)} ${percent(share.percent)}`,
              join(Object.entries(share.regions).map(([key, value]) => `${regionLabel(t, key)} ${percent(value)}`)),
            ] as const,
        ),
        [t('flRemote'), answer(scope.remote)],
        [t('flBioTitle'), scope.bio],
      ],
    },
    {
      step: 'contact',
      title: t('regStepContact'),
      rows: [
        [t('flPhone'), ltr(contact.phone)],
        [t('regPhoneWhatsapp'), answer(contact.phoneWhatsapp)],
        [t('email'), ltr(contact.email)],
        [t('flBackupPhone'), contact.backupPhone === '' ? '' : ltr(contact.backupPhone)],
        ...SOCIAL_LINK_PLATFORMS.flatMap((platform) => {
          const url = contact.socialLinks[platform]
          return url ? [[SOCIAL_LINK_LABELS[platform], ltr(url)] as const] : []
        }),
      ],
    },
    {
      step: 'financial',
      title: t('regStepFinancial'),
      rows: freelancer.financialAccounts.map(
        (account) => [institutionLabel(t, account.institutionName), ltr(account.accountNumber)] as const,
      ),
    },
  ]
}

const sections = computed(() => (freelancer.registration === null ? [] : buildSections(freelancer.registration)))

watch(
  () => [freelancer.action, freelancer.status] as const,
  () => {
    const failure = freelancer.failure
    if (!freelancer.didFail('submit') || !failure) {
      return
    }
    const items = submitMissingFrom(t, failure)
    if (items.length > 0) {
      missing.value = items
      return
    }
    showRegistrationFailure(failure)
  },
)

const submit = () => {
  if (!allAccepted.value) {
    showErrors.value = true
    return
  }
  missing.value = []
  freelancer.submit({ kind: 'consents', acceptedTerms: acceptedTerms.value, acceptedPrivacy: acceptedPrivacy.value })
}
</script>

<template>
  <AppStepBody v-if="freelancer.registration !== null" required-note>
    <div class="x10-review-hint d-flex align-center ga-3 pa-4 rounded-lg">
      <v-icon :icon="mdiClipboardCheckOutline" color="primary" />
      <p class="flex-grow-1 text-title-small ma-0">{{ $t('regReviewHint') }}</p>
    </div>
    <div v-if="missing.length > 0" class="x10-missing mt-4 pa-4 rounded-lg">
      <p class="text-title-small text-error mt-0 mb-2">{{ $t('submitMissingTitle') }}</p>
      <div v-for="(item, index) in missing" :key="index" class="d-flex align-center ga-2">
        <v-icon :icon="mdiAlertCircleOutline" size="18" color="error" />
        <p class="flex-grow-1 text-body-small ma-0">{{ item.label }}</p>
        <v-btn
          variant="text"
          color="primary"
          height="40"
          class="text-label-medium font-weight-bold"
          @click="freelancer.editFrom(item.step)"
        >
          {{ $t('fix') }}
        </v-btn>
      </div>
    </div>
    <AppReviewSection
      v-for="section in sections"
      :key="section.step"
      :title="section.title"
      :rows="section.rows"
      @edit="freelancer.editFrom(section.step)"
    />
    <AppSectionTitle :title="req($t('consentsTitle'))" />
    <v-checkbox v-model="acceptedPrivacy" hide-details density="compact">
      <template #label>
        <span class="text-body-medium">{{ $t('regConsentPrivacy') }}</span>
      </template>
    </v-checkbox>
    <v-checkbox v-model="acceptedTerms" hide-details density="compact">
      <template #label>
        <span class="text-body-medium">{{ $t('regConsentTerms') }}</span>
      </template>
    </v-checkbox>
    <p v-if="showErrors && !allAccepted" class="text-body-small text-error">{{ $t('acceptAllConsents') }}</p>
    <template #actions>
      <AppStepActions
        show-back
        :next-label="$t('submit')"
        :loading="freelancer.isLoadingFor('submit')"
        @back="freelancer.back()"
        @next="submit"
      />
    </template>
  </AppStepBody>
</template>

<style scoped>
.x10-review-hint {
  background-color: color-mix(in srgb, rgb(var(--v-theme-primary)) 10%, transparent);
  border: 1px solid color-mix(in srgb, rgb(var(--v-theme-primary)) 40%, transparent);
}

.x10-missing {
  background-color: rgb(var(--v-theme-error-container));
  border: 1px solid color-mix(in srgb, rgb(var(--v-theme-error)) 50%, transparent);
}
</style>
