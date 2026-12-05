<script setup lang="ts">
import { mdiSend } from '@mdi/js'
import { failureMessage } from '~/core/errors/failure-message'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import InquiryStatusChip from '~/features/support/components/InquiryStatusChip.vue'
import { useSupportStore } from '~/features/support/stores/support.store'

const REFRESH_EVERY_MS = 30_000

const route = useRoute()
const { t, locale } = useI18n()
const { translate, showFailure } = useFailureFeedback()
const support = useSupportStore()

const id = computed(() => Number(route.params.id))
const reply = ref('')
const inquiry = computed(() => (support.inquiry?.id === id.value ? support.inquiry : null))
const sending = computed(() => support.isLoadingFor('sendMessage'))
const failed = computed(() => support.action === 'loadInquiry' && support.status === 'failure')

const formatDate = (value: Date | null) =>
  value ? new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium', timeStyle: 'short' }).format(value) : ''

const load = () => {
  if (Number.isInteger(id.value) && id.value > 0 && !support.isLoading) {
    support.loadInquiry(id.value)
  }
}

const send = async () => {
  const text = reply.value.trim()
  if (text === '' || inquiry.value === null) {
    return
  }
  await support.sendMessage(inquiry.value.id, text)
  if (support.didSucceed('sendMessage')) {
    reply.value = ''
    return
  }
  if (support.failure) {
    showFailure(support.failure)
  }
}

let timer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  load()
  timer = setInterval(() => {
    if (document.visibilityState === 'visible') {
      load()
    }
  }, REFRESH_EVERY_MS)
})

onBeforeUnmount(() => {
  if (timer !== null) {
    clearInterval(timer)
  }
})
</script>

<template>
  <div class="x10-screen">
    <AppTopBar :title="inquiry?.subject ?? t('supportTitle')" />
    <AppErrorView
      v-if="inquiry === null && failed && support.failure"
      :message="failureMessage(translate, support.failure)"
      :retry-label="t('retry')"
      @retry="load"
    />
    <AppSkeletonThread v-else-if="inquiry === null" />
    <div v-else class="x10-content d-flex flex-column ga-4 px-5 py-5">
      <div class="d-flex align-center justify-space-between ga-2">
        <span class="text-body-small text-ink-secondary">{{ t(`inquiryCategory_${inquiry.category}`) }}</span>
        <InquiryStatusChip :status="inquiry.status" />
      </div>
      <ol class="x10-thread d-flex flex-column ga-3">
        <li
          v-for="message in inquiry.messages"
          :key="message.id"
          class="x10-bubble pa-3 rounded-lg"
          :class="message.fromStaff ? 'x10-bubble--staff' : 'x10-bubble--mine'"
        >
          <p class="text-label-medium">{{ message.fromStaff ? t('inquiryTeam') : t('inquiryYou') }}</p>
          <p class="text-body-medium mt-1 x10-pre-line">{{ message.body }}</p>
          <p class="text-body-small text-ink-secondary mt-1">{{ formatDate(message.createdAt) }}</p>
        </li>
      </ol>
      <p v-if="inquiry.status === 'closed'" class="text-body-small text-ink-secondary">{{ t('inquiryClosedHint') }}</p>
      <form class="d-flex flex-column ga-3" @submit.prevent="send">
        <v-textarea
          v-model="reply"
          :label="t('inquiryReply')"
          :disabled="sending"
          maxlength="5000"
          rows="3"
          auto-grow
          hide-details
        />
        <AppPrimaryButton type="submit" :label="t('inquirySend')" :icon="mdiSend" :loading="sending" :disabled="reply.trim() === ''" />
      </form>
    </div>
  </div>
</template>

<style scoped>
.x10-thread {
  list-style: none;
  padding: 0;
  margin: 0;
}

.x10-bubble {
  max-width: 85%;
  border: 1px solid rgb(var(--v-theme-border));
}

.x10-bubble--mine {
  align-self: flex-start;
}

.x10-bubble--staff {
  align-self: flex-end;
  border-color: rgb(var(--v-theme-primary));
  background-color: rgba(var(--v-theme-primary), 0.06);
}

.x10-pre-line {
  white-space: pre-line;
}
</style>
