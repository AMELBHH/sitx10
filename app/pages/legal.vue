<script setup lang="ts">
import { failureMessage } from '~/core/errors/failure-message'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { useLegalStore } from '~/features/support/stores/legal.store'

definePageMeta({ public: true })

const { t, locale } = useI18n()
const { translate } = useFailureFeedback()
const legal = useLegalStore()

const failed = computed(() => legal.action === 'loadDocuments' && legal.status === 'failure')

const formatDate = (value: Date | null) =>
  value ? new Intl.DateTimeFormat(locale.value, { dateStyle: 'long' }).format(value) : ''

onMounted(() => {
  legal.loadDocuments()
})
</script>

<template>
  <div class="x10-screen">
    <AppTopBar :title="t('legalTitle')" />
    <AppErrorView
      v-if="failed && legal.failure && !legal.documents.length"
      :message="failureMessage(translate, legal.failure)"
      :retry-label="t('retry')"
      @retry="legal.loadDocuments()"
    />
    <AppSkeletonDocument v-else-if="legal.isLoadingFor('loadDocuments') && !legal.documents.length" />
    <div v-else class="x10-content d-flex flex-column ga-6 px-5 py-5">
      <p v-if="!legal.documents.length" class="text-body-medium">{{ t('legalEmpty') }}</p>
      <section v-for="document in legal.documents" :key="document.id" class="x10-reveal x10-reveal--flat">
        <h2 class="text-title-large">{{ document.title }}</h2>
        <p class="text-body-small text-ink-secondary mt-1">
          {{ t('legalVersion', { version: document.version }) }} · {{ formatDate(document.publishedAt) }}
        </p>
        <p class="text-body-medium mt-3 x10-pre-line">{{ document.body }}</p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.x10-pre-line {
  white-space: pre-line;
}
</style>
