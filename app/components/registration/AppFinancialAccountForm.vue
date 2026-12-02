<script setup lang="ts">
import { mdiCheckCircleOutline, mdiFileDocumentOutline } from '@mdi/js'
import { fieldError, validationFailure } from '~/core/errors/failures'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { useServerFieldErrors } from '~/core/feedback/use-server-field-errors'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import { useDocumentPicker } from '~/core/files/use-document-picker'
import { FINANCIAL_INSTITUTIONS, MAX_SCAN_ATTEMPTS, newFinancialAccount } from '~/core/registration/registration.catalog'
import { cleanAccountNumber } from '~/core/registration/registration.cleaning'
import { institutionLabel } from '~/core/registration/registration.labels'
import { isOcrUnavailable, isUnrecognized } from '~/core/registration/scan-errors'
import { req } from '~/core/utils/text'
import type { Failure } from '~/core/errors/failures'
import type { FinancialAccount } from '~/core/registration/registration.types'
import type { RequestStatus } from '~/core/store/run'

const FIELDS = ['institutionName', 'accountNumber'] as const
const NUMBER_CHARS = /[^A-Za-z0-9 \-.]/g
const NUMBER_PATTERN = /^[A-Z0-9]{4,40}$/
const INSTITUTIONS: readonly string[] = FINANCIAL_INSTITUTIONS

type FinancialSource = {
  readonly action: string | null
  readonly status: RequestStatus
  readonly failure: Failure | null
  readonly readAccount: FinancialAccount | null
  readonly financialAccounts: readonly FinancialAccount[]
  readonly isLoadingFor: (action: 'addFinancial' | 'readFinancial') => boolean
  readonly readFinancialDocument: (file: File) => Promise<void>
  readonly addFinancialAccount: (account: FinancialAccount) => Promise<void>
  readonly uploadDocument: (
    type: 'financialProof',
    file: File,
    options: { financialAccountId?: number; acceptUnreadable?: boolean },
  ) => Promise<void>
}

const props = defineProps<{ source: FinancialSource }>()
const emit = defineEmits<{ done: [] }>()

const { t } = useI18n()
const snackbar = useSnackbar()
const { showRegistrationFailure } = useFailureFeedback()
const { pick } = useDocumentPicker()
const { serverError, clearServerError, handleFailure } = useServerFieldErrors()

const form = useTemplateRef('form')
const institution = ref<string | null>(null)
const number = ref('')
const proof = shallowRef<File | null>(null)
const proofRead = ref(false)
let attempts = 0
let idsBefore = new Set<number>()

const saving = computed(() => props.source.isLoadingFor('addFinancial'))
const reading = computed(() => props.source.isLoadingFor('readFinancial'))
const items = computed(() => INSTITUTIONS.map((id) => ({ value: id, title: institutionLabel(t, id) })))

const onNumber = (value: string) => {
  number.value = value.replace(NUMBER_CHARS, '').slice(0, 60)
  clearServerError('accountNumber')
}

const validateNumber = (value: unknown) => {
  const cleaned = cleanAccountNumber(typeof value === 'string' ? value : '')
  if (cleaned === '') {
    return t('fieldRequired')
  }
  return NUMBER_PATTERN.test(cleaned) || t('finNumberInvalid')
}

const attach = async () => {
  const file = await pick()
  if (!file) {
    return
  }
  proof.value = file
  proofRead.value = false
  await props.source.readFinancialDocument(file)
}

const onRead = () => {
  if (props.source.status === 'success') {
    const read = props.source.readAccount
    if (!read) {
      return
    }
    proofRead.value = true
    attempts = 0
    if (read.accountNumber !== '') {
      number.value = read.accountNumber
    }
    if (institution.value === null && INSTITUTIONS.includes(read.institutionName)) {
      institution.value = read.institutionName
    }
    snackbar.showSuccess(t('finReadDone'))
    return
  }
  const failure = props.source.failure
  if (!failure) {
    return
  }
  if (isOcrUnavailable(failure)) {
    snackbar.showError(t('ocrUnavailable'))
  }
  else if (isUnrecognized(failure)) {
    attempts += 1
    if (attempts < MAX_SCAN_ATTEMPTS) {
      proof.value = null
      snackbar.showError(t('docUnrecognizedRetry', { attempt: attempts, max: MAX_SCAN_ATTEMPTS }))
    }
    else {
      snackbar.showError(t('finScanManualAfterTries'))
    }
  }
  else {
    proof.value = null
    showRegistrationFailure(failure)
  }
}

const onSaved = () => {
  if (props.source.status === 'success') {
    const file = proof.value
    const added = props.source.financialAccounts.filter((account) => !idsBefore.has(account.id)).at(-1)
    if (file && !added) {
      snackbar.showError(t('errorUnexpected'))
    }
    emit('done')
    if (file && added) {
      props.source.uploadDocument('financialProof', file, { financialAccountId: added.id, acceptUnreadable: !proofRead.value })
    }
    return
  }
  const failure = props.source.failure
  if (!failure) {
    return
  }
  if (failure.kind === 'validation') {
    const translated = Object.fromEntries(
      FIELDS.flatMap((field) => {
        const error = fieldError(failure, field)
        if (error === null) {
          return []
        }
        const text = error === 'required' ? t('fieldRequired') : error === 'invalid' ? t('finNumberInvalid') : error
        return [[field, text]]
      }),
    )
    handleFailure(Object.keys(translated).length === 0 ? failure : validationFailure(translated), FIELDS)
    return
  }
  handleFailure(failure, FIELDS)
}

watch(
  () => props.source.status,
  (current, previous) => {
    if (current === previous || current === 'loading') {
      return
    }
    if (props.source.action === 'readFinancial') {
      onRead()
    }
    else if (props.source.action === 'addFinancial') {
      onSaved()
    }
  },
)

const save = async () => {
  const result = await form.value?.validate()
  if (!result?.valid) {
    return
  }
  idsBefore = new Set(props.source.financialAccounts.map((account) => account.id))
  props.source.addFinancialAccount(newFinancialAccount(number.value, institution.value ?? ''))
}
</script>

<template>
  <v-form ref="form" validate-on="submit" @submit.prevent="save">
    <p class="text-title-medium mb-4">{{ $t('regAddInstitution') }}</p>
    <v-select
      v-model="institution"
      :items="items"
      :label="req($t('finInstitutionName'))"
      :rules="[(value: unknown) => (value ? true : $t('fieldRequired'))]"
      :error-messages="serverError('institutionName') ?? undefined"
      :menu-props="{ maxHeight: 420 }"
      @update:model-value="clearServerError('institutionName')"
    />
    <v-btn
      class="mt-4 text-label-large"
      variant="outlined"
      color="primary"
      block
      :disabled="reading || saving"
      @click="attach"
    >
      <template #prepend>
        <AppLoader v-if="reading" small />
        <v-icon v-else :icon="proof === null ? mdiFileDocumentOutline : mdiCheckCircleOutline" />
      </template>
      <span class="text-truncate">{{ proof?.name ?? $t('finAttachDocument') }}</span>
    </v-btn>
    <p class="text-body-small mt-1">{{ $t('finAttachDocumentHint') }}</p>
    <v-text-field
      class="mt-4 x10-ltr"
      :model-value="number"
      :label="req($t('finAccountNumber'))"
      :hint="$t('finAccountNumberHint')"
      persistent-hint
      autocapitalize="characters"
      :rules="[validateNumber]"
      :error-messages="serverError('accountNumber') ?? undefined"
      @update:model-value="onNumber"
    />
    <div class="mt-8">
      <AppPrimaryButton type="submit" :label="$t('save')" :loading="saving" :disabled="reading" />
    </div>
  </v-form>
</template>
