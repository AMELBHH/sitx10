<script setup lang="ts">
import { mdiCheckCircleOutline, mdiDeleteOutline, mdiFileUploadOutline } from '@mdi/js'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import { useDocumentPicker } from '~/core/files/use-document-picker'
import { MAX_SCAN_ATTEMPTS } from '~/core/registration/registration.catalog'
import { isUnrecognized } from '~/core/registration/scan-errors'
import { useManualReview } from '~/core/registration/use-manual-review'
import { companyDocumentColor, companyDocumentLabel, companyDocumentStatus } from '~/features/company/company.documents'
import { useCompanyStore } from '~/features/company/stores/company.store'
import type { CompanyDocument, CompanyDocumentType } from '~/features/company/types/company.types'

const props = withDefaults(
  defineProps<{
    type: CompanyDocumentType
    slotKey: string | number
    document: CompanyDocument | null
    title?: string
    highlightMissing?: boolean
  }>(),
  { title: undefined, highlightMissing: false },
)
const emit = defineEmits<{ upload: [file: File, acceptUnreadable: boolean] }>()

const company = useCompanyStore()
const { t } = useI18n()
const snackbar = useSnackbar()
const { showRegistrationFailure } = useFailureFeedback()
const { pick } = useDocumentPicker()
const confirmManualReview = useManualReview()

let attempts = 0
let lastFile: File | null = null

const busy = computed(
  () =>
    company.isLoadingFor('uploadDocument', props.slotKey)
    || (props.document !== null && company.isLoadingFor('deleteDocument', props.document.id)),
)
const enabled = computed(() => !company.isLoading)

const upload = async () => {
  if (!enabled.value || busy.value) {
    return
  }
  const file = await pick()
  if (file) {
    lastFile = file
    emit('upload', file, false)
  }
}

watch(
  () => company.status,
  async (current, previous) => {
    if (company.action !== 'uploadDocument' || company.target !== props.slotKey || current === previous || current === 'loading') {
      return
    }
    if (current === 'success') {
      attempts = 0
      return
    }
    const failure = company.failure
    if (!failure) {
      return
    }
    if (!isUnrecognized(failure)) {
      showRegistrationFailure(failure)
      return
    }
    attempts += 1
    if (attempts < MAX_SCAN_ATTEMPTS) {
      snackbar.showError(t('docUnrecognizedRetry', { attempt: attempts, max: MAX_SCAN_ATTEMPTS }))
      return
    }
    if (lastFile && (await confirmManualReview())) {
      attempts = 0
      emit('upload', lastFile, true)
    }
  },
)
</script>

<template>
  <AppItemCard
    :icon="document === null ? mdiFileUploadOutline : mdiCheckCircleOutline"
    :highlight="companyDocumentColor(document, highlightMissing)"
    :title="title ?? $t(companyDocumentLabel(type))"
    :subtitle="companyDocumentStatus($t, document)"
    :clickable="enabled && !busy"
    @click="upload"
  >
    <template #trailing>
      <AppLoader v-if="busy" small class="ma-3" />
      <v-btn
        v-else-if="document !== null"
        :icon="mdiDeleteOutline"
        :aria-label="$t('delete')"
        :title="$t('delete')"
        :disabled="!enabled"
        variant="text"
        color="on-surface"
        height="40"
        @click.stop="company.deleteDocument(document)"
      />
      <span v-else class="text-label-medium text-primary pe-2">{{ $t('upload') }}</span>
    </template>
  </AppItemCard>
</template>
