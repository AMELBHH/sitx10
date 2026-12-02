<script setup lang="ts">
import { validationFailure } from '~/core/errors/failures'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { useServerFieldErrors } from '~/core/feedback/use-server-field-errors'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import { req } from '~/core/utils/text'
import { useRules } from '~/core/validation/rules'
import { ACCOUNT_NAME_MAX, ACCOUNT_NAME_MIN, BUSINESS_DOCUMENTS } from '~/features/company/company.catalog'
import CompanyLegalDocuments from '~/features/company/components/CompanyLegalDocuments.vue'
import { useCompanyStore } from '~/features/company/stores/company.store'
import type { AccountNameSource, CompanyDocumentType } from '~/features/company/types/company.types'
import { wilayaLabel, WILAYAS } from '~/features/company/wilayas'

const FIELDS = [
  'accountName',
  'companyName',
  'branch',
  'accountNameSource',
  'wilaya',
  'address',
  'registrationNumber',
  'ns',
  'nif',
  'capital',
] as const
const ACCOUNT_NAME_CHARS = /^[\p{L}\p{N} .'&\-_]+$/u
const IDENTIFIER_CHARS = /[^A-Za-z0-9/ \-.]/g

const company = useCompanyStore()
const rules = useRules()
const { t, locale } = useI18n()
const snackbar = useSnackbar()
const { showRegistrationFailure } = useFailureFeedback()
const { serverError, clearServerError, clearServerErrors, handleFailure } = useServerFieldErrors()

const business = company.profile?.business
const form = useTemplateRef('form')
const accountName = ref(business?.accountName ?? '')
const companyName = ref(business?.companyName ?? '')
const branch = ref(business?.branch ?? '')
const address = ref(business?.address ?? '')
const registrationNumber = ref(business?.registrationNumber ?? '')
const ns = ref(business?.ns ?? '')
const nif = ref(business?.nif ?? '')
const capital = ref(business?.capital?.toString() ?? '')
const source = ref<AccountNameSource>(business?.accountNameSource ?? 'company')
const wilaya = ref<string | null>(business?.wilaya || null)

const registered = computed(() => company.registered)
const wilayaItems = computed(() => WILAYAS.map((item) => ({ value: item.code, title: wilayaLabel(item.code, locale.value) })))
const sourceOptions = computed(() => [
  { value: 'company' as const, label: t('companyNameOption') },
  { value: 'branch' as const, label: t('companyBranchOption') },
])

const IDENTIFIERS = { registrationNumber, ns, nif }

const onIdentifier = (field: keyof typeof IDENTIFIERS, value: string) => {
  IDENTIFIERS[field].value = value.replace(IDENTIFIER_CHARS, '')
  clearServerError(field)
}

const onCapital = (value: string) => {
  capital.value = value.replace(/\D/g, '').slice(0, 15)
  clearServerError('capital')
}

const validateAccountName = (value: unknown) => {
  const text = typeof value === 'string' ? value.trim() : ''
  if (text === '') {
    return t('fieldRequired')
  }
  const valid = text.length >= ACCOUNT_NAME_MIN && text.length <= ACCOUNT_NAME_MAX && ACCOUNT_NAME_CHARS.test(text)
  return valid || t('companyAccountNameInvalid', { min: ACCOUNT_NAME_MIN, max: ACCOUNT_NAME_MAX })
}

const branchRules = computed(() => (source.value === 'branch' ? [rules.required] : []))

const fillFrom = (documentType: CompanyDocumentType) => {
  const scanned = company.documentOf(documentType)?.business
  if (!scanned) {
    return
  }
  const hasFields =
    [scanned.registrationNumber, scanned.companyName, scanned.address, scanned.wilaya, scanned.ns, scanned.nif].some(
      (value) => value !== '',
    ) || scanned.capital !== null
  if (!hasFields) {
    return
  }
  const put = (target: Ref<string>, value: string) => {
    if (value !== '') {
      target.value = value
    }
  }
  put(registrationNumber, scanned.registrationNumber)
  put(companyName, scanned.companyName)
  put(address, scanned.address)
  put(ns, scanned.ns)
  put(nif, scanned.nif)
  if (scanned.capital !== null) {
    capital.value = String(scanned.capital)
  }
  if (WILAYAS.some((item) => item.code === scanned.wilaya)) {
    wilaya.value = scanned.wilaya
  }
  clearServerErrors()
  snackbar.showSuccess(t('scanFilled'))
}

watch(
  () => [company.action, company.status] as const,
  () => {
    if (company.didSucceed('uploadDocument')) {
      const target = company.target as CompanyDocumentType
      if (BUSINESS_DOCUMENTS.includes(target)) {
        fillFrom(target)
      }
      return
    }
    if (company.didFail('deleteDocument') && company.failure) {
      showRegistrationFailure(company.failure)
      return
    }
    const failure = company.failure
    if (!company.didFail('saveSection') || !failure) {
      return
    }
    const nameError = failure.kind === 'validation' ? failure.details.accountName : undefined
    const message = Array.isArray(nameError) ? String(nameError[0] ?? '') : typeof nameError === 'string' ? nameError : null
    if (failure.kind === 'validation' && message !== null) {
      const lower = message.toLowerCase()
      const text = lower.includes('already')
        ? t('companyAccountNameTaken')
        : lower.includes('reserved')
          ? t('companyAccountNameReserved')
          : t('companyAccountNameInvalid', { min: ACCOUNT_NAME_MIN, max: ACCOUNT_NAME_MAX })
      handleFailure(validationFailure({ ...failure.details, accountName: text }), FIELDS)
      return
    }
    handleFailure(failure, FIELDS)
  },
)

const submit = async () => {
  const result = await form.value?.validate()
  if (!result?.valid) {
    return
  }
  const parsed = Number.parseInt(capital.value, 10)
  company.saveSection({
    kind: 'business',
    accountName: accountName.value,
    companyName: companyName.value,
    branch: branch.value,
    accountNameSource: source.value,
    wilaya: wilaya.value ?? '',
    address: address.value,
    registrationNumber: registrationNumber.value,
    ns: ns.value,
    nif: nif.value,
    capital: Number.isNaN(parsed) ? null : parsed,
  })
}
</script>

<template>
  <v-form ref="form" validate-on="submit" class="fill-height" @submit.prevent="submit">
    <AppStepBody required-note>
      <template v-if="registered">
        <AppScanBanner class="mt-4" :title="$t('companyScanDocsTitle')" :text="$t('companyScanDocsHint')" />
        <CompanyLegalDocuments class="mt-4" />
        <v-text-field
          v-model="companyName"
          class="mt-4"
          :label="req($t('companyInstitutionName'))"
          :rules="[rules.required]"
          :error-messages="serverError('companyName') ?? undefined"
          @update:model-value="clearServerError('companyName')"
        />
        <v-text-field
          v-model="branch"
          class="mt-4"
          :label="source === 'branch' ? req($t('companyBranch')) : $t('companyBranch')"
          :rules="branchRules"
          :error-messages="serverError('branch') ?? undefined"
          @update:model-value="clearServerError('branch')"
        />
        <template v-if="branch.trim() !== ''">
          <AppSectionTitle :title="$t('companyAccountNameQuestion')" />
          <AppSegmented v-model="source" :options="sourceOptions" />
        </template>
      </template>
      <v-text-field
        v-else
        v-model="accountName"
        class="mt-4"
        :label="req($t('companyAccountName'))"
        :hint="$t('companyAccountNameRules', { min: ACCOUNT_NAME_MIN, max: ACCOUNT_NAME_MAX })"
        persistent-hint
        :rules="[validateAccountName]"
        :error-messages="serverError('accountName') ?? undefined"
        @update:model-value="clearServerError('accountName')"
      />
      <v-select
        v-model="wilaya"
        class="mt-4"
        :items="wilayaItems"
        :label="req(registered ? $t('companyHqWilaya') : $t('wilaya'))"
        :rules="[(value: unknown) => (value ? true : $t('fieldRequired'))]"
        :error-messages="serverError('wilaya') ?? undefined"
        :menu-props="{ maxHeight: 420 }"
        @update:model-value="clearServerError('wilaya')"
      />
      <v-text-field
        v-model="address"
        class="mt-4"
        :label="req(registered ? $t('companyHqAddress') : $t('address'))"
        :rules="[rules.required]"
        :error-messages="serverError('address') ?? undefined"
        @update:model-value="clearServerError('address')"
      />
      <template v-if="registered">
        <AppSectionTitle :title="$t('legalInfo')" />
        <v-text-field
          class="x10-ltr"
          :model-value="registrationNumber"
          :label="req($t('commercialRegister'))"
          :rules="[rules.required]"
          :error-messages="serverError('registrationNumber') ?? undefined"
          @update:model-value="onIdentifier('registrationNumber', $event)"
        />
        <v-text-field
          class="mt-4 x10-ltr"
          :model-value="ns"
          :label="req($t('nationalId'))"
          :rules="[rules.required]"
          :error-messages="serverError('ns') ?? undefined"
          @update:model-value="onIdentifier('ns', $event)"
        />
        <v-text-field
          class="mt-4 x10-ltr"
          :model-value="nif"
          :label="req($t('taxId'))"
          :rules="[rules.required]"
          :error-messages="serverError('nif') ?? undefined"
          @update:model-value="onIdentifier('nif', $event)"
        />
      </template>
      <v-text-field
        class="mt-4 x10-ltr"
        :model-value="capital"
        :label="$t('companyCapital')"
        :suffix="$t('companyCurrency')"
        inputmode="numeric"
        :error-messages="serverError('capital') ?? undefined"
        @update:model-value="onCapital"
      />
      <template #actions>
        <AppStepActions show-back :loading="company.isLoadingFor('saveSection')" @back="company.back()" @next="submit" />
      </template>
    </AppStepBody>
  </v-form>
</template>
