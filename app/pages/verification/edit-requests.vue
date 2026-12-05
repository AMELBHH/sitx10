<script setup lang="ts">
import { useApi } from '~/core/api/use-api'
import { failureMessage } from '~/core/errors/failure-message'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import type { Failure } from '~/core/errors/failures'
import { createEditRequestService, EDIT_TOPICS } from '~/features/edit-requests/edit-requests'
import type { EditRequest, EditStatus, EditTopic } from '~/features/edit-requests/edit-requests'

const { t, locale } = useI18n()
const snackbar = useSnackbar()
const { translate, showFailure } = useFailureFeedback()
const service = createEditRequestService(useApi())

const requests = shallowRef<EditRequest[] | null>(null)
const loadFailure = shallowRef<Failure | null>(null)
const topic = ref<EditTopic>('profile')
const message = ref('')
const sending = ref(false)

const topics = computed(() => EDIT_TOPICS.map((value) => ({ value, title: t(`editTopic_${value}`) })))

const STATUS_COLORS: Record<EditStatus, string> = { pending: 'warning', approved: 'success', rejected: 'error' }

const formatDate = (value: Date | null) =>
  value ? new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium' }).format(value) : ''

const load = async () => {
  const result = await service.list()
  if (result.ok) {
    requests.value = result.value
    loadFailure.value = null
    return
  }
  loadFailure.value = result.failure
}

const submit = async () => {
  const text = message.value.trim()
  if (text === '' || sending.value) {
    return
  }
  sending.value = true
  const result = await service.submit(topic.value, text)
  sending.value = false
  if (result.ok) {
    message.value = ''
    snackbar.showSuccess(t('editRequestSent'))
    requests.value = [result.value, ...(requests.value ?? [])]
    return
  }
  showFailure(result.failure)
}

onMounted(load)
</script>

<template>
  <div class="x10-screen">
    <AppTopBar :title="t('editRequestsTitle')" />
    <AppErrorView
      v-if="requests === null && loadFailure"
      :message="failureMessage(translate, loadFailure)"
      :retry-label="t('retry')"
      @retry="load"
    />
    <AppSkeletonCardList v-else-if="requests === null" intro form :count="2" />
    <div v-else class="x10-content d-flex flex-column ga-4 px-5 py-5">
      <p class="text-body-medium text-ink-secondary">{{ t('editRequestsIntro') }}</p>
      <form class="d-flex flex-column ga-3" @submit.prevent="submit">
        <v-select v-model="topic" :items="topics" :label="t('editRequestTopic')" :disabled="sending" />
        <v-textarea
          v-model="message"
          :label="t('editRequestMessage')"
          :disabled="sending"
          maxlength="2000"
          rows="4"
          auto-grow
        />
        <AppPrimaryButton type="submit" :label="t('editRequestSend')" :loading="sending" :disabled="message.trim() === ''" />
      </form>
      <section v-if="requests.length" class="d-flex flex-column ga-2">
        <h2 class="text-title-medium">{{ t('editRequestsMine') }}</h2>
        <v-card v-for="item in requests" :key="item.id" border flat class="pa-4 x10-reveal">
          <div class="d-flex align-center justify-space-between ga-2">
            <span class="text-title-small">{{ t(`editTopic_${item.topic}`) }}</span>
            <v-chip :color="STATUS_COLORS[item.status]" size="small" variant="tonal">
              {{ t(`editStatus_${item.status}`) }}
            </v-chip>
          </div>
          <p class="text-body-medium mt-2 x10-pre-line">{{ item.message }}</p>
          <p v-if="item.status === 'approved'" class="text-body-small text-ink-secondary mt-2">
            {{ t('editRequestApprovedHint') }}
          </p>
          <p v-if="item.status === 'rejected' && item.staffNote" class="text-body-small mt-2">
            {{ t('editRequestRejectedReason', { reason: item.staffNote }) }}
          </p>
          <p class="text-body-small text-ink-secondary mt-1">{{ formatDate(item.createdAt) }}</p>
        </v-card>
      </section>
    </div>
  </div>
</template>

<style scoped>
.x10-pre-line {
  white-space: pre-line;
}
</style>
