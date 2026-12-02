<script setup lang="ts">
import { mdiCheckCircleOutline, mdiDeleteOutline, mdiFileUploadOutline } from '@mdi/js'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import { useDocumentPicker } from '~/core/files/use-document-picker'
import { MAX_SCAN_ATTEMPTS } from '~/core/registration/registration.catalog'
import { isUnrecognized } from '~/core/registration/scan-errors'
import { useManualReview } from '~/core/registration/use-manual-review'
import { req } from '~/core/utils/text'
import { DOCUMENT_LABELS } from '~/features/influencer-registration/registration.labels'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'
import type { DocumentType, RegistrationDocument } from '~/features/influencer-registration/types/registration.types'

const props = withDefaults(
  defineProps<{
    type: DocumentType
    slotKey: string | number
    document: RegistrationDocument | null
    busy: boolean
    enabled: boolean
    highlightMissing?: boolean
    required?: boolean
  }>(),
  { highlightMissing: false, required: false },
)
const emit = defineEmits<{ upload: [file: File, acceptUnreadable: boolean]; delete: [document: RegistrationDocument] }>()

const registration = useRegistrationStore()
const { t } = useI18n()
const snackbar = useSnackbar()
const { pick } = useDocumentPicker()
const confirmManualReview = useManualReview()

let attempts = 0
let lastFile: File | null = null

const title = computed(() => (props.required ? req(t(DOCUMENT_LABELS[props.type])) : t(DOCUMENT_LABELS[props.type])))
const subtitle = computed(() => {
  const document = props.document
  if (document === null) {
    return t('documentsSubtitle')
  }
  if (document.verified) {
    return t('documentVerified')
  }
  if (document.check === 'needsManualReview') {
    return t('regNeedsReview')
  }
  if (document.check === 'passed') {
    return t('regDocChecked')
  }
  return document.fileName === '' ? t('documentUploaded') : document.fileName
})
const highlight = computed(() => {
  if (props.document !== null) {
    return 'success'
  }
  return props.highlightMissing ? 'error' : undefined
})

const upload = async () => {
  if (!props.enabled || props.busy) {
    return
  }
  const file = await pick()
  if (file) {
    lastFile = file
    emit('upload', file, false)
  }
}

watch(
  () => registration.status,
  async (current, previous) => {
    if (
      registration.action !== 'uploadDocument'
      || registration.target !== props.slotKey
      || current === previous
      || current === 'loading'
    ) {
      return
    }
    if (current === 'success') {
      attempts = 0
      return
    }
    const failure = registration.failure
    if (!failure || !isUnrecognized(failure)) {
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
    :highlight="highlight"
    :title="title"
    :subtitle="subtitle"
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
        @click.stop="emit('delete', document)"
      />
      <span v-else class="text-label-medium text-primary pe-2">{{ $t('upload') }}</span>
    </template>
  </AppItemCard>
</template>
