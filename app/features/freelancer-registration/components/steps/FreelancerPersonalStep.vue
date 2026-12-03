<script setup lang="ts">
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { useServerFieldErrors } from '~/core/feedback/use-server-field-errors'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import { hasScannedIdentity } from '~/core/registration/registration.catalog'
import type { IdentityKind } from '~/core/registration/registration.types'
import { isUnrecognized } from '~/core/registration/scan-errors'
import { req } from '~/core/utils/text'
import { useRules } from '~/core/validation/rules'
import { wilayaLabel, WILAYAS } from '~/features/company/wilayas'
import FreelancerDocumentTile from '~/features/freelancer-registration/components/FreelancerDocumentTile.vue'
import { IDENTITY_DOCUMENTS } from '~/features/freelancer-registration/freelancer.catalog'
import { freelancerDocumentList } from '~/features/freelancer-registration/freelancer.labels'
import { useFreelancerStore } from '~/features/freelancer-registration/stores/freelancer.store'
import type { FreelancerDocumentType } from '~/features/freelancer-registration/types/freelancer.types'
import { NATIONAL_ID_LENGTH } from '~/features/influencer-registration/registration.catalog'

const FIELDS = ['firstName', 'lastName', 'nationalId', 'birthDate', 'birthPlace', 'displayName', 'hasLegalDocument', 'wilaya', 'address'] as const

const freelancer = useFreelancerStore()
const rules = useRules()
const { t, locale } = useI18n()
const snackbar = useSnackbar()
const { showRegistrationFailure } = useFailureFeedback()
const { serverError, clearServerError, clearServerErrors, handleFailure } = useServerFieldErrors()

const seed = freelancer.registration?.personal
const form = useTemplateRef('form')
const firstName = ref(seed?.firstName ?? '')
const lastName = ref(seed?.lastName ?? '')
const birthDate = ref<Date | null>(seed?.birthDate ?? null)
const nationalId = ref(seed?.nationalId ?? '')
const birthPlace = ref(seed?.birthPlace ?? '')
const displayName = ref(seed?.displayName ?? '')
const hasLegalDocument = ref<boolean | null>(seed?.hasLegalDocument ?? null)
const wilaya = ref<string | null>(seed?.wilaya || null)
const address = ref(seed?.address ?? '')
const showErrors = ref(false)
const identity = ref<IdentityKind>(freelancer.documentOf('passport') !== null && !freelancer.hasIdCard ? 'passport' : 'idCard')

const identityType = computed<FreelancerDocumentType>(() => (identity.value === 'idCard' ? 'identityFront' : 'passport'))
const identityOptions = computed(() => [
  { value: 'idCard' as const, label: t('regIdCard') },
  { value: 'passport' as const, label: t('docPassport') },
])
const legalOptions = computed(() => [
  { value: true, label: t('yes') },
  { value: false, label: t('no') },
])
const wilayaItems = computed(() => WILAYAS.map((item) => ({ value: item.code, title: wilayaLabel(item.code, locale.value) })))
const photoUrl = computed(() => freelancer.registration?.profileImageUrl ?? null)
const photoKey = computed(() =>
  photoUrl.value === null ? undefined : `${photoUrl.value}#${freelancer.registration?.updatedAt?.getTime() ?? ''}`,
)
const legalMissing = computed(() => hasLegalDocument.value === true && freelancer.documentOf('legalDocument') === null)

const now = new Date()
const minBirth = new Date(now.getFullYear() - 90, 0, 1)
const maxBirth = new Date(now.getFullYear() - 13, now.getMonth(), now.getDate())
const fallbackBirth = new Date(now.getFullYear() - 20, 0, 1)

const onNationalId = (value: string) => {
  nationalId.value = value.replace(/\D/g, '').slice(0, NATIONAL_ID_LENGTH)
  clearServerError('nationalId')
}

const validateNationalId = (value: unknown) => {
  const text = typeof value === 'string' ? value.trim() : ''
  if (text === '') {
    return t('fieldRequired')
  }
  return text.length === NATIONAL_ID_LENGTH || t('regNationalIdInvalid')
}

const fillFrom = (type: FreelancerDocumentType) => {
  const scanned = freelancer.documentOf(type)?.scanned
  if (!scanned || !hasScannedIdentity(scanned)) {
    return
  }
  if (scanned.firstName !== '') {
    firstName.value = scanned.firstName
  }
  if (scanned.lastName !== '') {
    lastName.value = scanned.lastName
  }
  if (scanned.birthPlace !== '') {
    birthPlace.value = scanned.birthPlace
  }
  const digits = scanned.nationalId.replace(/\D/g, '')
  if (digits.length === NATIONAL_ID_LENGTH) {
    nationalId.value = digits
  }
  birthDate.value = scanned.birthDate ?? birthDate.value
  clearServerErrors()
  snackbar.showSuccess(t('scanFilled'))
}

watch(
  () => [freelancer.action, freelancer.status] as const,
  () => {
    if (freelancer.didSucceed('uploadDocument')) {
      const target = freelancer.target as FreelancerDocumentType
      if (IDENTITY_DOCUMENTS.includes(target)) {
        fillFrom(target)
      }
      return
    }
    const failure = freelancer.failure
    if (!failure || freelancer.status !== 'failure') {
      return
    }
    if (freelancer.action === 'saveSection') {
      handleFailure(failure, FIELDS)
    }
    else if (freelancer.action === 'uploadDocument' && !isUnrecognized(failure)) {
      showRegistrationFailure(failure)
    }
    else if (['deleteDocument', 'uploadPhoto', 'deletePhoto'].includes(freelancer.action ?? '')) {
      showRegistrationFailure(failure)
    }
  },
)

const submit = async () => {
  const result = await form.value?.validate()
  const complete =
    result?.valid
    && freelancer.hasIdentity
    && birthDate.value !== null
    && hasLegalDocument.value !== null
    && !legalMissing.value
    && (hasLegalDocument.value === false || wilaya.value !== null)
    && photoUrl.value !== null
  if (!complete || birthDate.value === null) {
    showErrors.value = true
    return
  }
  freelancer.saveSection({
    kind: 'personal',
    firstName: firstName.value,
    lastName: lastName.value,
    nationalId: nationalId.value,
    birthDate: birthDate.value,
    birthPlace: birthPlace.value,
    displayName: displayName.value,
    hasLegalDocument: hasLegalDocument.value,
    wilaya: wilaya.value ?? '',
    address: address.value,
  })
}
</script>

<template>
  <v-form ref="form" validate-on="submit" class="fill-height" @submit.prevent="submit">
    <AppStepBody required-note>
      <AppScanBanner :title="$t('scanFromIdTitle')" :text="$t('scanFromIdHint')" />
      <AppSegmented v-model="identity" class="mt-4" :options="identityOptions" />
      <FreelancerDocumentTile
        :key="identityType"
        class="mt-4"
        :type="identityType"
        required
        :highlight-missing="showErrors && freelancer.documentOf(identityType) === null"
      />
      <p v-if="showErrors && !freelancer.hasIdentity" class="text-body-small text-error mt-3 mb-0">
        {{ $t('missingDocumentsWarning', { documents: freelancerDocumentList($t, [identityType]) }) }}
      </p>
      <AppSectionTitle :title="$t('regFullName')" />
      <div class="d-flex ga-3">
        <v-text-field
          v-model="firstName"
          :label="req($t('firstName'))"
          :rules="[rules.required]"
          :error-messages="serverError('firstName') ?? undefined"
          @update:model-value="clearServerError('firstName')"
        />
        <v-text-field
          v-model="lastName"
          :label="req($t('lastName'))"
          :rules="[rules.required]"
          :error-messages="serverError('lastName') ?? undefined"
          @update:model-value="clearServerError('lastName')"
        />
      </div>
      <AppDateField
        v-model="birthDate"
        class="mt-4"
        :label="req($t('dateOfBirth'))"
        :min="minBirth"
        :max="maxBirth"
        :fallback="fallbackBirth"
        :error-messages="serverError('birthDate') ?? (showErrors && birthDate === null ? $t('fieldRequired') : null)"
      />
      <v-text-field
        class="mt-4 x10-ltr"
        inputmode="numeric"
        :model-value="nationalId"
        :label="req($t('flNationalId'))"
        :placeholder="$t('regNationalIdHint')"
        :rules="[validateNationalId]"
        :error-messages="serverError('nationalId') ?? undefined"
        @update:model-value="onNationalId"
      />
      <v-text-field
        v-model="birthPlace"
        class="mt-4"
        :label="req($t('birthPlace'))"
        :rules="[rules.required]"
        :error-messages="serverError('birthPlace') ?? undefined"
        @update:model-value="clearServerError('birthPlace')"
      />
      <v-text-field
        v-model="displayName"
        class="mt-4"
        :label="req($t('flDisplayName'))"
        :rules="[rules.required]"
        maxlength="255"
        :error-messages="serverError('displayName') ?? undefined"
        @update:model-value="clearServerError('displayName')"
      />
      <AppSectionTitle :title="req($t('flLegalQuestion'))" />
      <v-radio-group v-model="hasLegalDocument" inline hide-details @update:model-value="clearServerError('hasLegalDocument')">
        <v-radio v-for="option in legalOptions" :key="String(option.value)" :value="option.value">
          <template #label>
            <span class="text-body-medium">{{ option.label }}</span>
          </template>
        </v-radio>
      </v-radio-group>
      <p
        v-if="(showErrors && hasLegalDocument === null) || serverError('hasLegalDocument') !== null"
        class="text-body-small text-error"
      >
        {{ serverError('hasLegalDocument') ?? $t('fieldRequired') }}
      </p>
      <template v-if="hasLegalDocument === true">
        <FreelancerDocumentTile
          class="mt-3"
          type="legalDocument"
          required
          :highlight-missing="showErrors && legalMissing"
        />
        <AppSectionTitle :title="$t('flHqTitle')" />
        <v-autocomplete
          v-model="wilaya"
          :items="wilayaItems"
          :label="req($t('wilaya'))"
          :error-messages="serverError('wilaya') ?? (showErrors && wilaya === null ? $t('fieldRequired') : undefined)"
          @update:model-value="clearServerError('wilaya')"
        />
        <v-text-field
          v-model="address"
          class="mt-4"
          :label="req($t('address'))"
          :rules="[rules.required]"
          maxlength="255"
          :error-messages="serverError('address') ?? undefined"
          @update:model-value="clearServerError('address')"
        />
      </template>
      <AppSectionTitle :title="req($t('flPhotoTitle'))" />
      <AppPhotoPicker
        :url="photoUrl"
        :cache-key="photoKey"
        :busy="freelancer.isLoadingFor('uploadPhoto') || freelancer.isLoadingFor('deletePhoto')"
        :show-error="showErrors"
        :subtitle="$t('flPhotoSubtitle')"
        @picked="(file: File) => freelancer.uploadPhoto(file)"
        @remove="freelancer.deletePhoto()"
      />
      <template #actions>
        <AppStepActions
          show-back
          :loading="freelancer.isLoadingFor('saveSection')"
          @back="freelancer.back()"
          @next="submit"
        />
      </template>
    </AppStepBody>
  </v-form>
</template>
