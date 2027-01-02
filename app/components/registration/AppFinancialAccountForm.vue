<script setup lang="ts">
import { mdiCheckCircleOutline, mdiFileDocumentOutline } from '@mdi/js'
import { fieldError, validationFailure } from '~/core/errors/failures'
import { useServerFieldErrors } from '~/core/feedback/use-server-field-errors'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import { useDocumentPicker } from '~/core/files/use-document-picker'
import { FINANCIAL_INSTITUTIONS, newFinancialAccount } from '~/core/registration/registration.catalog'
import { cleanAccountNumber } from '~/core/registration/registration.cleaning'
import { institutionLabel } from '~/core/registration/registration.labels'
import { req } from '~/core/utils/text'
import type { Failure } from '~/core/errors/failures'
import type { FinancialAccount } from '~/core/registration/registration.types'
import type { RequestStatus } from '~/core/store/run'

const FIELDS = ['institutionName', 'accountNumber'] as const
const NUMBER_MAX = 60
const NUMBER_PATTERN = /^[A-Z0-9]{4,40}$/
const INSTITUTIONS: readonly string[] = FINANCIAL_INSTITUTIONS

type FinancialSource = {
  readonly action: string | null
  readonly status: RequestStatus
  readonly failure: Failure | null
  readonly financialAccounts: readonly FinancialAccount[]
  readonly isLoadingFor: (action: 'addFinancial') => boolean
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
const { pick } = useDocumentPicker()
const { serverError, clearServerError, handleFailure } = useServerFieldErrors()

const form = useTemplateRef('form')
const institution = ref<string | null>(null)
const number = ref('')
const proof = shallowRef<File | null>(null)
let idsBefore = new Set<number>()

const saving = computed(() => props.source.isLoadingFor('addFinancial'))
const items = computed(() => INSTITUTIONS.map((id) => ({ value: id, title: institutionLabel(t, id) })))

const onNumber = (value: string) => {
  number.value = value.slice(0, NUMBER_MAX)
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
  if (file) {
    proof.value = file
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
      props.source.uploadDocument('financialProof', file, { financialAccountId: added.id, acceptUnreadable: true })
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
    if (props.source.action === 'addFinancial') {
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
      :disabled="saving"
      @click="attach"
    >
      <template #prepend>
        <v-icon :icon="proof === null ? mdiFileDocumentOutline : mdiCheckCircleOutline" />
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
      <AppPrimaryButton type="submit" :label="$t('save')" :loading="saving" />
    </div>
  </v-form>
</template>
