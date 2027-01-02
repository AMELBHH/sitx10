<script setup lang="ts">
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { useServerFieldErrors } from '~/core/feedback/use-server-field-errors'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import { hasScannedIdentity } from '~/core/registration/registration.catalog'
import type { IdentityKind } from '~/core/registration/registration.types'
import { req } from '~/core/utils/text'
import { useRules } from '~/core/validation/rules'
import { IDENTITY_DOCUMENTS, OTHER_ROLE, rolesFor } from '~/features/company/company.catalog'
import { companyRoleKey } from '~/features/company/company.labels'
import CompanyIdentityDocuments from '~/features/company/components/CompanyIdentityDocuments.vue'
import { useCompanyStore } from '~/features/company/stores/company.store'
import type { CompanyDocumentType } from '~/features/company/types/company.types'
import { NATIONAL_ID_LENGTH } from '~/features/influencer-registration/registration.catalog'

const FIELDS = ['firstName', 'lastName', 'nationalId', 'birthDate', 'role', 'roleOther'] as const

const company = useCompanyStore()
const rules = useRules()
const { t } = useI18n()
const snackbar = useSnackbar()
const { showRegistrationFailure } = useFailureFeedback()
const { serverError, clearServerError, clearServerErrors, handleFailure } = useServerFieldErrors()

const personal = company.profile?.personal
const form = useTemplateRef('form')
const firstName = ref(personal?.firstName ?? '')
const lastName = ref(personal?.lastName ?? '')
const nationalId = ref(personal?.nationalId ?? '')
const roleOther = ref(personal?.roleOther ?? '')
const birthDate = ref<Date | null>(personal?.birthDate ?? null)
const role = ref<string | null>(personal?.role || null)
const showErrors = ref(false)
const identity = ref<IdentityKind>(company.documentOf('passport') !== null && !company.hasIdCard ? 'passport' : 'idCard')

const type = computed(() => company.businessType ?? 'individualActivity')
const registered = computed(() => type.value === 'registeredBusiness')
const now = new Date()
const minBirth = new Date(now.getFullYear() - 90, 0, 1)
const maxBirth = new Date(now.getFullYear() - 18, now.getMonth(), now.getDate())
const fallbackBirth = new Date(now.getFullYear() - 30, 0, 1)

const onNationalId = (value: string) => {
  nationalId.value = value.replace(/\D/g, '').slice(0, NATIONAL_ID_LENGTH)
  clearServerError('nationalId')
}

const nationalIdRule = (value: unknown) => {
  const text = typeof value === 'string' ? value : ''
  if (text === '') {
    return t('fieldRequired')
  }
  return text.length === NATIONAL_ID_LENGTH || t('regNationalIdInvalid')
}

const fillFrom = (documentType: CompanyDocumentType) => {
  const scanned = company.documentOf(documentType)?.scanned
  if (!scanned || !hasScannedIdentity(scanned)) {
    return
  }
  if (scanned.firstName !== '') {
    firstName.value = scanned.firstName
  }
  if (scanned.lastName !== '') {
    lastName.value = scanned.lastName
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
  () => [company.action, company.status] as const,
  () => {
    if (company.didSucceed('uploadDocument')) {
      const target = company.target as CompanyDocumentType
      if (IDENTITY_DOCUMENTS.includes(target)) {
        fillFrom(target)
      }
      return
    }
    const failure = company.failure
    if (!failure || company.status !== 'failure') {
      return
    }
    if (company.action === 'saveSection') {
      handleFailure(failure, FIELDS)
    }
    else if (company.action === 'deleteDocument') {
      showRegistrationFailure(failure)
    }
  },
)

const submit = async () => {
  const result = await form.value?.validate()
  if (!result?.valid || !company.hasIdentity || role.value === null || (registered.value && birthDate.value === null)) {
    showErrors.value = true
    return
  }
  company.saveSection({
    kind: 'personal',
    firstName: firstName.value,
    lastName: lastName.value,
    nationalId: nationalId.value,
    birthDate: registered.value ? birthDate.value : null,
    role: role.value,
    roleOther: roleOther.value,
  })
}
</script>

<template>
  <v-form ref="form" validate-on="submit" class="fill-height" @submit.prevent="submit">
    <AppStepBody required-note>
      <AppScanBanner :title="$t('scanFromIdTitle')" :text="$t('scanFromIdHint')" />
      <CompanyIdentityDocuments v-model="identity" class="mt-4" :show-errors="showErrors" />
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
        :model-value="nationalId"
        :label="req($t('regNationalId'))"
        :placeholder="$t('regNationalIdHint')"
        inputmode="numeric"
        :rules="[nationalIdRule]"
        :error-messages="serverError('nationalId') ?? undefined"
        @update:model-value="onNationalId"
      />
      <AppDateField
        v-if="registered"
        v-model="birthDate"
        class="mt-4"
        :label="req($t('dateOfBirth'))"
        :min="minBirth"
        :max="maxBirth"
        :fallback="fallbackBirth"
        :error-messages="serverError('birthDate') ?? (showErrors && birthDate === null ? $t('fieldRequired') : null)"
      />
      <AppSectionTitle :title="req($t('companyRoleTitle'))" />
      <v-radio-group v-model="role" hide-details>
        <v-radio v-for="item in rolesFor(type)" :key="item" :value="item">
          <template #label>
            <span class="text-body-medium">{{ $t(companyRoleKey(item)) }}</span>
          </template>
        </v-radio>
      </v-radio-group>
      <v-text-field
        v-if="role === OTHER_ROLE"
        v-model="roleOther"
        class="mt-2"
        :label="req($t('companyRoleOtherHint'))"
        :rules="[rules.required]"
        :error-messages="serverError('roleOther') ?? undefined"
        @update:model-value="clearServerError('roleOther')"
      />
      <p v-if="(showErrors && role === null) || serverError('role') !== null" class="text-body-small text-error">
        {{ $t('fieldRequired') }}
      </p>
      <template #actions>
        <AppStepActions show-back :loading="company.isLoadingFor('saveSection')" @back="company.back()" @next="submit" />
      </template>
    </AppStepBody>
  </v-form>
</template>
