<script setup lang="ts">
import { mdiCheckCircle, mdiFileUploadOutline, mdiInformationOutline } from '@mdi/js'
import { failureMessage } from '~/core/errors/failure-message'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import { useDocumentPicker } from '~/core/files/use-document-picker'
import { checkFile, FILE_RULES } from '~/core/utils/file-rules'
import { AuthRoutes } from '~/features/auth/auth.routes'
import VerificationCopyRow from '~/features/verification/components/VerificationCopyRow.vue'
import VerificationNoticeFrame from '~/features/verification/components/VerificationNoticeFrame.vue'
import { useVerificationStore } from '~/features/verification/stores/verification.store'
import { feeFor, PAYMENT_METHODS } from '~/features/verification/types/verification.types'
import type { PaymentMethod, PaymentTarget } from '~/features/verification/types/verification.types'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const snackbar = useSnackbar()
const { translate, showFailure } = useFailureFeedback()
const { pick } = useDocumentPicker()
const verification = useVerificationStore()

const reference = ref('')

const target = computed((): PaymentTarget | null => {
  const context = typeof route.query.context === 'string' ? route.query.context : ''
  const contextId = Number(route.query.contextId)
  return context !== '' && Number.isInteger(contextId) && contextId > 0 ? { context, contextId } : null
})

const settings = computed(() => verification.settings)
const sending = computed(() => verification.isLoadingFor('submitPayment'))
const loadFailed = computed(() => verification.action === 'loadSettings' && verification.status === 'failure')

const METHOD_LABELS: Record<PaymentMethod, string> = {
  baridiMob: 'paymentMethodBaridiMob',
  postOffice: 'paymentMethodPostOffice',
  bankTransfer: 'paymentMethodBankTransfer',
}

const amount = computed(() =>
  settings.value && target.value ? `${feeFor(settings.value, target.value.context)} ${settings.value.currency}` : '',
)

const pickReceipt = async () => {
  const file = await pick()
  if (file === null) {
    return
  }
  const check = checkFile(FILE_RULES.documents, file)
  if (check === 'badExtension') {
    snackbar.showError(t('fileBadExtension'))
    return
  }
  if (check === 'tooLarge') {
    snackbar.showError(t('fileTooLarge'))
    return
  }
  verification.chooseReceipt(file)
}

const submit = async () => {
  const current = target.value
  if (current === null) {
    return
  }
  await verification.submitPayment(current, reference.value)
  if (verification.didSucceed('submitPayment')) {
    snackbar.showSuccess(t('paymentSent'))
    await verification.loadOverview()
    router.back()
    return
  }
  const failure = verification.failure
  if (failure !== null) {
    showFailure(failure)
  }
}

onMounted(() => {
  if (target.value === null) {
    navigateTo(AuthRoutes.splash, { replace: true })
    return
  }
  verification.loadPaymentSettings()
})
</script>

<template>
  <div class="x10-screen">
    <AppTopBar :title="t('paymentTitle')" />
    <AppErrorView
      v-if="settings === null && loadFailed && verification.failure"
      :message="failureMessage(translate, verification.failure)"
      :retry-label="t('retry')"
      @retry="verification.loadPaymentSettings()"
    />
    <AppSkeletonPayment v-else-if="settings === null" />
    <div v-else class="x10-content d-flex flex-column ga-5 px-6 py-5">
      <div class="bg-gold-gradient text-on-gold rounded-xl pa-5 text-center">
        <p class="text-label-large">{{ t('paymentAmount') }}</p>
        <p class="text-headline-medium font-weight-bold mt-1" dir="ltr">{{ amount }}</p>
      </div>

      <section>
        <h2 class="text-title-medium mb-2">{{ t('paymentAccountTitle') }}</h2>
        <VerificationCopyRow v-if="settings.accountHolder" :label="t('paymentAccountHolder')" :value="settings.accountHolder" />
        <VerificationCopyRow v-if="settings.ccpNumber" :label="t('paymentCcp')" :value="settings.ccpNumber" />
        <VerificationCopyRow v-if="settings.ccpKey" :label="t('paymentCcpKey')" :value="settings.ccpKey" />
        <VerificationCopyRow v-if="settings.rip" :label="t('paymentRip')" :value="settings.rip" />
        <VerificationNoticeFrame v-if="settings.instructions" :icon="mdiInformationOutline" class="mt-3">
          <p class="x10-pre-line">{{ settings.instructions }}</p>
        </VerificationNoticeFrame>
      </section>

      <section>
        <h2 class="text-title-medium mb-2">{{ t('paymentMethodTitle') }}</h2>
        <v-chip-group v-model="verification.method" mandatory selected-class="text-primary" column>
          <v-chip v-for="method in PAYMENT_METHODS" :key="method" :value="method" :disabled="sending" filter>
            {{ t(METHOD_LABELS[method]) }}
          </v-chip>
        </v-chip-group>
      </section>

      <v-text-field v-model="reference" :label="t('paymentReference')" :disabled="sending" class="x10-ltr" dir="ltr" />

      <section>
        <h2 class="text-title-medium">{{ t('paymentReceipt') }}</h2>
        <p class="text-body-small mb-2">{{ t('paymentReceiptHint') }}</p>
        <v-btn
          variant="outlined"
          block
          :disabled="sending"
          :prepend-icon="verification.receipt ? mdiCheckCircle : mdiFileUploadOutline"
          @click="pickReceipt"
        >
          <span class="text-truncate">{{ verification.receipt?.name ?? t('paymentChooseReceipt') }}</span>
        </v-btn>
      </section>

      <AppPrimaryButton
        :label="t('paymentSubmit')"
        :loading="sending"
        :disabled="verification.receipt === null"
        @click="submit"
      />
    </div>
  </div>
</template>

<style scoped>
.x10-pre-line {
  white-space: pre-line;
}
</style>
