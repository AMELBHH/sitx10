<script setup lang="ts">
import { mdiAlertCircleOutline, mdiClipboardCheckOutline } from '@mdi/js'
import { countryName } from '~/core/catalog/countries'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { institutionLabel, platformLabel } from '~/core/registration/registration.labels'
import { percentText } from '~/core/utils/percent'
import { ltr, req } from '~/core/utils/text'
import { IDENTITY_DOCUMENTS, LEVEL_PERCENT } from '~/features/influencer-registration/registration.catalog'
import {
  adContentTypeLabel,
  DOCUMENT_LABELS,
  ENTITY_TYPE_LABELS,
  languageKey,
  LEVEL_LABELS,
} from '~/features/influencer-registration/registration.labels'
import { useCategoryCatalog } from '~/features/catalog/category-catalog.store'
import { submitMissingFrom } from '~/features/influencer-registration/registration.review'
import type { SubmitMissing } from '~/features/influencer-registration/registration.review'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'
import type { Registration, RegistrationStep } from '~/features/influencer-registration/types/registration.types'

type Row = readonly [string, string]
type Section = { readonly step: RegistrationStep; readonly title: string; readonly rows: readonly Row[] }

const registration = useRegistrationStore()
const catalog = useCategoryCatalog()
onMounted(() => {
  catalog.load()
})
const { t, locale } = useI18n()
const { showRegistrationFailure } = useFailureFeedback()

const consents = registration.registration?.consents
const acceptedPrivacy = ref(consents?.acceptedPrivacy ?? false)
const acceptedTerms = ref(consents?.acceptedTerms ?? false)
const showErrors = ref(false)
const missing = shallowRef<readonly SubmitMissing[]>([])

const allAccepted = computed(() => acceptedPrivacy.value && acceptedTerms.value)
const language = computed(() => locale.value.slice(0, 2))
const separator = computed(() => t('listSeparator'))

const join = (items: readonly string[]) => items.join(separator.value)
const formatDate = (date: Date) => new Intl.DateTimeFormat(locale.value, { year: 'numeric', month: 'short', day: 'numeric' }).format(date)

const buildSections = (current: Registration): Section[] => {
  const { personal, profile, contact, optional } = current
  return [
    {
      step: 'personal',
      title: t('regStepPersonal'),
      rows: [
        [t('firstName'), personal.firstName],
        [t('lastName'), personal.lastName],
        [t('regNationalId'), ltr(personal.nationalId)],
        [t('dateOfBirth'), personal.birthDate === null ? '' : formatDate(personal.birthDate)],
        [t('birthPlace'), personal.birthPlace],
        [t('regEntityShort'), personal.entityType === null ? '' : t(ENTITY_TYPE_LABELS[personal.entityType])],
        [t('regIdentityDocument'), join(IDENTITY_DOCUMENTS.filter((type) => registration.documentOf(type) !== null).map((type) => t(DOCUMENT_LABELS[type])))],
      ],
    },
    {
      step: 'profile',
      title: t('regStepProfile'),
      rows: [
        [t('regDisplayName'), profile.displayName],
        [t('regPrimaryCategories'), join(profile.primaryCategories.map(catalog.label))],
        [t('regSecondaryCategories'), join(profile.secondaryCategories.map(catalog.label))],
        [
          t('regContentLanguages'),
          join(
            profile.contentLanguages.map(
              (item) =>
                `${item.name !== '' ? item.name : t(languageKey(item.code))} (${t(LEVEL_LABELS[item.level])} ${ltr(`${LEVEL_PERCENT[item.level]}%`)})`,
            ),
          ),
        ],
        [t('regAddressLanguages'), join(profile.addressLanguages.map((code) => t(languageKey(code))))],
      ],
    },
    {
      step: 'contact',
      title: t('regStepContact'),
      rows: [
        [t('phone'), ltr(contact.phone)],
        [t('whatsapp'), ltr(contact.whatsapp)],
        [t('email'), ltr(contact.email)],
        [t('regBackupPhone'), contact.backupPhone === '' ? '' : ltr(contact.backupPhone)],
        [t('regDeliveryAddress'), contact.deliveryAddress],
      ],
    },
    {
      step: 'accounts',
      title: t('regStepSocial'),
      rows: registration.socialAccounts.map(
        (account) =>
          [
            platformLabel(t, account.platform),
            [
              ...(account.accountName !== '' ? [account.accountName] : []),
              ...(account.followers > 0 ? [t('followersCount', { count: String(account.followers) })] : []),
            ].join(' · '),
          ] as const,
      ),
    },
    {
      step: 'optional',
      title: t('regStepOptional'),
      rows: [
        [t('regBio'), optional.bio],
        [
          t('audCountries'),
          join(optional.audience.countries.map((share) => `${countryName(share.country, language.value)} ${ltr(`${percentText(share.percent)}%`)}`)),
        ],
        [t('regContentTypesTitle'), join(optional.contentTypes.map((id) => adContentTypeLabel(t, id)))],
        [t('regPortfolioTitle'), registration.portfolio.length === 0 ? '' : String(registration.portfolio.length)],
      ],
    },
    {
      step: 'financial',
      title: t('regStepFinancial'),
      rows: registration.financialAccounts.map(
        (account) => [institutionLabel(t, account.institutionName), ltr(account.accountNumber)] as const,
      ),
    },
  ]
}

const sections = computed(() => (registration.registration === null ? [] : buildSections(registration.registration)))

watch(
  () => [registration.action, registration.status] as const,
  () => {
    const failure = registration.failure
    if (!registration.didFail('submit') || !failure) {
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
  registration.submit({ kind: 'consents', acceptedTerms: acceptedTerms.value, acceptedPrivacy: acceptedPrivacy.value })
}
</script>

<template>
  <AppStepBody v-if="registration.registration !== null" required-note>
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
          @click="registration.editFrom(item.step)"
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
      @edit="registration.editFrom(section.step)"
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
        :loading="registration.isLoadingFor('submit')"
        @back="registration.back()"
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
