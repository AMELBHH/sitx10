<script setup lang="ts">
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import { useSupportStore } from '~/features/support/stores/support.store'
import { SupportRoutes } from '~/features/support/support.routes'
import { INQUIRY_CATEGORIES } from '~/features/support/types/support.types'
import type { InquiryCategory } from '~/features/support/types/support.types'

const { t } = useI18n()
const snackbar = useSnackbar()
const { showFailure } = useFailureFeedback()
const support = useSupportStore()

const category = ref<InquiryCategory>('verification')
const subject = ref('')
const message = ref('')

const sending = computed(() => support.isLoadingFor('openInquiry'))
const ready = computed(() => subject.value.trim() !== '' && message.value.trim() !== '')
const categories = computed(() => INQUIRY_CATEGORIES.map((value) => ({ value, title: t(`inquiryCategory_${value}`) })))

const submit = async () => {
  if (!ready.value) {
    return
  }
  await support.openInquiry({ category: category.value, subject: subject.value, message: message.value })
  if (support.didSucceed('openInquiry') && support.inquiry) {
    snackbar.showSuccess(t('inquirySent'))
    await navigateTo(SupportRoutes.inquiry(support.inquiry.id), { replace: true })
    return
  }
  if (support.failure) {
    showFailure(support.failure)
  }
}
</script>

<template>
  <div class="x10-screen">
    <AppTopBar :title="t('inquiryNew')" />
    <form class="x10-content d-flex flex-column ga-4 px-5 py-5" @submit.prevent="submit">
      <v-select v-model="category" :items="categories" :label="t('inquiryCategory')" :disabled="sending" />
      <v-text-field v-model="subject" :label="t('inquirySubject')" :disabled="sending" maxlength="200" />
      <v-textarea
        v-model="message"
        :label="t('inquiryMessage')"
        :disabled="sending"
        maxlength="5000"
        rows="6"
        auto-grow
      />
      <AppPrimaryButton type="submit" :label="t('inquirySend')" :loading="sending" :disabled="!ready" />
    </form>
  </div>
</template>
