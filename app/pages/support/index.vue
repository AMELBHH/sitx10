<script setup lang="ts">
import { mdiChevronLeft, mdiChevronRight, mdiMessageQuestionOutline, mdiPlus } from '@mdi/js'
import { useLocale } from 'vuetify'
import { failureMessage } from '~/core/errors/failure-message'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import InquiryStatusChip from '~/features/support/components/InquiryStatusChip.vue'
import { useSupportStore } from '~/features/support/stores/support.store'
import { SupportRoutes } from '~/features/support/support.routes'

const { t, locale } = useI18n()
const { isRtl } = useLocale()
const { translate } = useFailureFeedback()
const support = useSupportStore()

const loading = computed(() => support.isLoadingFor('loadInquiries'))
const failed = computed(() => support.action === 'loadInquiries' && support.status === 'failure')

const formatDate = (value: Date | null) =>
  value ? new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium', timeStyle: 'short' }).format(value) : ''

onMounted(() => {
  support.loadInquiries()
})
</script>

<template>
  <div class="x10-screen">
    <AppTopBar :title="t('supportTitle')" />
    <AppErrorView
      v-if="failed && support.failure && !support.inquiries.length"
      :message="failureMessage(translate, support.failure)"
      :retry-label="t('retry')"
      @retry="support.loadInquiries()"
    />
    <AppSkeletonCardList v-else-if="loading && !support.inquiries.length" intro action />
    <div v-else class="x10-content d-flex flex-column ga-4 px-5 py-5">
      <p class="text-body-medium text-ink-secondary">{{ t('supportIntro') }}</p>
      <AppPrimaryButton :label="t('inquiryNew')" :icon="mdiPlus" @click="navigateTo(SupportRoutes.newInquiry)" />
      <AppEmptyView
        v-if="!support.inquiries.length"
        :icon="mdiMessageQuestionOutline"
        :title="t('inquiriesEmpty')"
        :subtitle="t('inquiriesEmptyHint')"
      />
      <v-list v-else bg-color="transparent" class="pa-0 d-flex flex-column ga-2">
        <v-list-item
          v-for="item in support.inquiries"
          :key="item.id"
          :to="SupportRoutes.inquiry(item.id)"
          rounded="lg"
          border
          class="py-3 x10-reveal"
        >
          <v-list-item-title class="text-title-small">{{ item.subject }}</v-list-item-title>
          <v-list-item-subtitle class="mt-1">
            {{ t(`inquiryCategory_${item.category}`) }} · {{ formatDate(item.lastMessageAt) }}
          </v-list-item-subtitle>
          <template #append>
            <InquiryStatusChip :status="item.status" class="me-2" />
            <v-icon :icon="isRtl ? mdiChevronLeft : mdiChevronRight" size="20" />
          </template>
        </v-list-item>
      </v-list>
    </div>
  </div>
</template>
