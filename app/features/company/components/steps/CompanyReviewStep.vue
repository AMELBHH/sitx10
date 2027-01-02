<script setup lang="ts">
import { mdiAlertCircleOutline, mdiCalendarCheckOutline, mdiClipboardCheckOutline } from '@mdi/js'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { institutionLabel, platformLabel } from '~/core/registration/registration.labels'
import { ltr, req } from '~/core/utils/text'
import { BUSINESS_DOCUMENTS, IDENTITY_DOCUMENTS, OTHER_ACTIVITY, OTHER_ROLE } from '~/features/company/company.catalog'
import { activityAreaKey, BUSINESS_TYPE_LABELS, companyDocumentList, companyRoleKey } from '~/features/company/company.labels'
import { missingFrom } from '~/features/company/company.review'
import type { MissingItem } from '~/features/company/company.review'
import { useCompanyStore } from '~/features/company/stores/company.store'
import type { CompanyDocumentType, CompanyProfile, CompanyStep } from '~/features/company/types/company.types'
import { wilayaLabel } from '~/features/company/wilayas'

type Row = readonly [string, string]
type Section = { readonly step: CompanyStep; readonly title: string; readonly rows: readonly Row[] }

const company = useCompanyStore()
const { t, locale } = useI18n()
const { showRegistrationFailure } = useFailureFeedback()

const consents = company.profile?.consents
const acceptedPrivacy = ref(consents?.acceptedPrivacy ?? false)
const acceptedTerms = ref(consents?.acceptedTerms ?? false)
const showErrors = ref(false)
const missing = shallowRef<readonly MissingItem[]>([])

const allAccepted = computed(() => acceptedPrivacy.value && acceptedTerms.value)

const code = (value: string) => (value === '' ? '' : ltr(value))
const answer = (value: boolean | null) => (value === null ? '' : t(value ? 'yes' : 'no'))
const docs = (types: readonly CompanyDocumentType[]) =>
  companyDocumentList(t, types.filter((type) => company.documentOf(type) !== null))
const formatDate = (date: Date) => new Intl.DateTimeFormat(locale.value, { year: 'numeric', month: 'short', day: 'numeric' }).format(date)

const roleText = (role: string, other: string) => {
  if (role === '') {
    return ''
  }
  return role === OTHER_ROLE ? other : t(companyRoleKey(role))
}

const buildSections = (profile: CompanyProfile): Section[] => {
  const registered = company.registered
  const { personal, business, presence, contact } = profile
  return [
    {
      step: 'type',
      title: t('companyStepType'),
      rows: [[t('businessTypeQuestion'), profile.businessType === null ? '' : t(BUSINESS_TYPE_LABELS[profile.businessType].title)]],
    },
    {
      step: 'personal',
      title: t('companyStepPersonal'),
      rows: [
        [t('firstName'), personal.firstName],
        [t('lastName'), personal.lastName],
        [t('regNationalId'), code(personal.nationalId)],
        [t('dateOfBirth'), personal.birthDate === null ? '' : formatDate(personal.birthDate)],
        [t('companyRoleTitle'), roleText(personal.role, personal.roleOther)],
        [t('regIdentityDocument'), docs(IDENTITY_DOCUMENTS)],
      ],
    },
    {
      step: 'business',
      title: t('companyStepBusiness'),
      rows: [
        ...(registered
          ? [[t('companyInstitutionName'), business.companyName] as const, [t('companyBranch'), business.branch] as const]
          : [[t('companyAccountName'), business.accountName] as const]),
        [registered ? t('companyHqWilaya') : t('wilaya'), business.wilaya === '' ? '' : wilayaLabel(business.wilaya, locale.value)],
        [registered ? t('companyHqAddress') : t('address'), business.address],
        ...(registered
          ? [
              [t('commercialRegister'), code(business.registrationNumber)] as const,
              [t('nationalId'), code(business.ns)] as const,
              [t('taxId'), code(business.nif)] as const,
              [t('documentsTitle'), docs(BUSINESS_DOCUMENTS)] as const,
            ]
          : []),
        [t('companyCapital'), business.capital === null ? '' : `${ltr(String(business.capital))} ${t('companyCurrency')}`],
      ],
    },
    {
      step: 'presence',
      title: t('companyStepPresence'),
      rows: [
        [
          t('companyActivitiesTitle'),
          presence.activityAreas
            .map((area) => (area === OTHER_ACTIVITY && presence.activityOther !== '' ? presence.activityOther : t(activityAreaKey(area))))
            .join(t('listSeparator')),
        ],
        ...presence.marketingPages.map(
          (page) =>
            [
              platformLabel(t, page.platform),
              [
                page.accountName !== '' ? page.accountName : ltr(page.url),
                ...((page.followers ?? 0) > 0 ? [t('followersCount', { count: ltr(String(page.followers)) })] : []),
              ].join(' · '),
            ] as const,
        ),
        [t('companyBio'), presence.bio],
      ],
    },
    {
      step: 'contact',
      title: t('companyStepContact'),
      rows: [
        [t('companyAccountPhone'), code(company.account?.phone ?? '')],
        [t('companyAccountPhoneWhatsapp'), answer(contact.accountPhoneWhatsapp)],
        [t('email'), code(contact.email)],
        [t('companyPhone'), code(contact.phone)],
        [t('companyPhoneWhatsapp'), answer(contact.phoneWhatsapp)],
        [t('companyEmail'), code(contact.officialEmail)],
        ...(registered ? [[t('companyPhone2'), code(contact.phone2)] as const] : []),
      ],
    },
    {
      step: 'finish',
      title: t('companyStepFinish'),
      rows: [
        ...company.financialAccounts.map((account) => [institutionLabel(t, account.institutionName), ltr(account.accountNumber)] as const),
        ...(registered
          ? [
              [
                t('companyLicensesTitle'),
                company
                  .documentsOf('license')
                  .map((license) => (license.description !== '' ? license.description : license.fileName))
                  .join(t('listSeparator')),
              ] as const,
            ]
          : []),
      ],
    },
  ]
}

const sections = computed(() => (company.profile === null ? [] : buildSections(company.profile)))

watch(
  () => [company.action, company.status] as const,
  () => {
    const failure = company.failure
    if (!company.didFail('submit') || !failure) {
      return
    }
    const items = missingFrom(t, failure)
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
  company.submit({ kind: 'consents', acceptedTerms: acceptedTerms.value, acceptedPrivacy: acceptedPrivacy.value })
}
</script>

<template>
  <AppStepBody v-if="company.profile !== null" required-note>
    <div class="x10-review-hint d-flex align-center ga-3 pa-4 rounded-lg">
      <v-icon :icon="mdiClipboardCheckOutline" color="primary" />
      <p class="flex-grow-1 text-title-small ma-0">{{ $t('regReviewHint') }}</p>
    </div>
    <div v-if="missing.length > 0" class="x10-missing mt-4 pa-4 rounded-lg">
      <p class="text-title-small text-error mt-0 mb-2">{{ $t('submitMissingTitle') }}</p>
      <div v-for="(item, index) in missing" :key="index" class="d-flex align-center ga-2">
        <v-icon :icon="mdiAlertCircleOutline" size="18" color="error" />
        <p class="flex-grow-1 text-body-small ma-0">{{ item.label }}</p>
        <v-btn variant="text" color="primary" height="40" class="text-label-medium font-weight-bold" @click="company.editFrom(item.step)">
          {{ $t('fix') }}
        </v-btn>
      </div>
    </div>
    <AppReviewSection
      v-for="section in sections"
      :key="section.step"
      :title="section.title"
      :rows="section.rows"
      @edit="company.editFrom(section.step)"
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
    <AppScanBanner class="mt-4" :title="$t('regStepReview')" :text="$t('companyMeetingNote')" :icon="mdiCalendarCheckOutline" />
    <template #actions>
      <AppStepActions
        show-back
        :next-label="$t('submitForReview')"
        :loading="company.isLoadingFor('submit')"
        @back="company.back()"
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
