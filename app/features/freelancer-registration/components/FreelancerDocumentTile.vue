<script setup lang="ts">
import { mdiCheckCircleOutline, mdiDeleteOutline, mdiFileUploadOutline } from '@mdi/js'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import { useDocumentPicker } from '~/core/files/use-document-picker'
import { MAX_SCAN_ATTEMPTS } from '~/core/registration/registration.catalog'
import { isUnrecognized } from '~/core/registration/scan-errors'
import { useManualReview } from '~/core/registration/use-manual-review'
import { req } from '~/core/utils/text'
import { freelancerDocumentLabel } from '~/features/freelancer-registration/freelancer.labels'
import { useFreelancerStore } from '~/features/freelancer-registration/stores/freelancer.store'
import type { FreelancerDocument, FreelancerDocumentType } from '~/features/freelancer-registration/types/freelancer.types'

const props = withDefaults(
  defineProps<{ type: FreelancerDocumentType; highlightMissing?: boolean; required?: boolean }>(),
  { highlightMissing: false, required: false },
)

const freelancer = useFreelancerStore()
const { t } = useI18n()
const snackbar = useSnackbar()
const { pick } = useDocumentPicker()
const confirmManualReview = useManualReview()

let attempts = 0
let lastFile: File | null = null

const document = computed(() => freelancer.documentOf(props.type))
const busy = computed(() => freelancer.isLoadingFor('uploadDocument', props.type) || freelancer.isLoadingFor('deleteDocument', props.type))
const enabled = computed(() => !freelancer.isLoading)
const title = computed(() => (props.required ? req(t(freelancerDocumentLabel(props.type))) : t(freelancerDocumentLabel(props.type))))
const subtitle = computed(() => {
  const current = document.value
  if (current === null) {
    return t('documentsSubtitle')
  }
  if (current.check === 'needsManualReview') {
    return t('regNeedsReview')
  }
  if (current.check === 'passed') {
    return t('regDocChecked')
  }
  return current.fileName === '' ? t('documentUploaded') : current.fileName
})
const highlight = computed(() => {
  if (document.value !== null) {
    return 'success'
  }
  return props.highlightMissing ? 'error' : undefined
})

const send = (file: File, acceptUnreadable: boolean) => freelancer.uploadDocument(props.type, file, { acceptUnreadable })

const upload = async () => {
  if (!enabled.value || busy.value) {
    return
  }
  const file = await pick()
  if (file) {
    lastFile = file
    send(file, false)
  }
}

const remove = (current: FreelancerDocument) => freelancer.deleteDocument(current)

watch(
  () => freelancer.status,
  async (current, previous) => {
    if (
      freelancer.action !== 'uploadDocument'
      || freelancer.target !== props.type
      || current === previous
      || current === 'loading'
    ) {
      return
    }
    if (current === 'success') {
      attempts = 0
      return
    }
    const failure = freelancer.failure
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
      send(lastFile, true)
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
        @click.stop="remove(document)"
      />
      <span v-else class="text-label-medium text-primary pe-2">{{ $t('upload') }}</span>
    </template>
  </AppItemCard>
</template>
