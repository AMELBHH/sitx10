<script setup lang="ts">
import { mdiRadioboxBlank } from '@mdi/js'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { useServerFieldErrors } from '~/core/feedback/use-server-field-errors'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import { hasScannedIdentity } from '~/core/registration/registration.catalog'
import type { IdentityKind } from '~/core/registration/registration.types'
import { isUnrecognized } from '~/core/registration/scan-errors'
import { req } from '~/core/utils/text'
import { useRules } from '~/core/validation/rules'
import RegistrationIdentityDocuments from '~/features/influencer-registration/components/RegistrationIdentityDocuments.vue'
import { IDENTITY_DOCUMENTS, NATIONAL_ID_LENGTH } from '~/features/influencer-registration/registration.catalog'
import { ENTITY_TYPE_LABELS } from '~/features/influencer-registration/registration.labels'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'
import { ENTITY_TYPES } from '~/features/influencer-registration/types/registration.types'
import type { DocumentType, EntityType } from '~/features/influencer-registration/types/registration.types'

const FIELDS = ['firstName', 'lastName', 'nationalId', 'birthDate', 'birthPlace', 'entityType'] as const
const COMING_SOON = ['regEntityRadio', 'regEntityTv'] as const

const registration = useRegistrationStore()
const rules = useRules()
const { t } = useI18n()
const snackbar = useSnackbar()
const { showRegistrationFailure } = useFailureFeedback()
const { serverError, clearServerError, clearServerErrors, handleFailure } = useServerFieldErrors()

const seed = registration.registration?.personal
const form = useTemplateRef('form')
const firstName = ref(seed?.firstName ?? '')
const lastName = ref(seed?.lastName ?? '')
const birthPlace = ref(seed?.birthPlace ?? '')
const nationalId = ref(seed?.nationalId ?? '')
const birthDate = ref<Date | null>(seed?.birthDate ?? null)
const entityType = ref<EntityType | null>(seed?.entityType ?? null)
const showErrors = ref(false)
const identity = ref<IdentityKind>(
  registration.documentOf('passport') !== null && !registration.hasIdCard ? 'passport' : 'idCard',
)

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

const fillFrom = (type: DocumentType) => {
  const scanned = registration.documentOf(type)?.scanned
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
  () => [registration.action, registration.status] as const,
  () => {
    if (registration.didSucceed('uploadDocument')) {
      const target = registration.target as DocumentType
      if (IDENTITY_DOCUMENTS.includes(target)) {
        fillFrom(target)
      }
      return
    }
    const failure = registration.failure
    if (!failure || registration.status !== 'failure') {
      return
    }
    if (registration.action === 'saveSection') {
      handleFailure(failure, FIELDS)
    }
    else if (registration.action === 'uploadDocument' && !isUnrecognized(failure)) {
      showRegistrationFailure(failure)
    }
    else if (registration.action === 'deleteDocument') {
      showRegistrationFailure(failure)
    }
  },
)

const submit = async () => {
  const result = await form.value?.validate()
  if (!result?.valid || !registration.hasIdentity || birthDate.value === null || entityType.value === null) {
    showErrors.value = true
    return
  }
  registration.saveSection({
    kind: 'personal',
    firstName: firstName.value,
    lastName: lastName.value,
    birthDate: birthDate.value,
    birthPlace: birthPlace.value,
    nationalId: nationalId.value,
    entityType: entityType.value,
  })
}
</script>

<template>
  <v-form ref="form" validate-on="submit" class="fill-height" @submit.prevent="submit">
    <AppStepBody required-note>
      <AppScanBanner :title="$t('scanFromIdTitle')" :text="$t('scanFromIdHint')" />
      <RegistrationIdentityDocuments v-model="identity" class="mt-4" :show-errors="showErrors" />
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
      <v-text-field
        class="mt-4 x10-ltr"
        inputmode="numeric"
        :model-value="nationalId"
        :label="req($t('regNationalId'))"
        :placeholder="$t('regNationalIdHint')"
        :rules="[validateNationalId]"
        :error-messages="serverError('nationalId') ?? undefined"
        @update:model-value="onNationalId"
      />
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
        v-model="birthPlace"
        class="mt-4"
        :label="req($t('birthPlace'))"
        :rules="[rules.required]"
        :error-messages="serverError('birthPlace') ?? undefined"
        @update:model-value="clearServerError('birthPlace')"
      />
      <AppSectionTitle :title="req($t('regEntityQuestion'))" />
      <v-radio-group v-model="entityType" hide-details @update:model-value="clearServerError('entityType')">
        <v-radio v-for="item in ENTITY_TYPES" :key="item" :value="item">
          <template #label>
            <span class="text-body-medium">{{ $t(ENTITY_TYPE_LABELS[item]) }}</span>
          </template>
        </v-radio>
      </v-radio-group>
      <div v-for="label in COMING_SOON" :key="label" class="x10-soon d-flex align-center ga-4 py-2 ps-2" aria-disabled="true">
        <v-icon :icon="mdiRadioboxBlank" color="ink-disabled" />
        <div>
          <p class="text-body-medium ma-0">{{ $t(label) }}</p>
          <p class="text-body-small ma-0">{{ $t('comingSoon') }}</p>
        </div>
      </div>
      <p v-if="(showErrors && entityType === null) || serverError('entityType') !== null" class="text-body-small text-error">
        {{ serverError('entityType') ?? $t('fieldRequired') }}
      </p>
      <template #actions>
        <AppStepActions :loading="registration.isLoadingFor('saveSection')" @next="submit" />
      </template>
    </AppStepBody>
  </v-form>
</template>

<style scoped>
.x10-soon {
  opacity: 0.38;
}
</style>
