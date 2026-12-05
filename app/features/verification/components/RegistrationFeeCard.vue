<script setup lang="ts">
import { mdiChevronLeft, mdiChevronRight, mdiImageOutline } from '@mdi/js'
import { useLocale } from 'vuetify'
import { moneyText } from '~/core/utils/format'
import { useVerificationStore } from '~/features/verification/stores/verification.store'
import { feeFor, latestPayment } from '~/features/verification/types/verification.types'
import { PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS, PAYMENT_STATUS_TONES } from '~/features/verification/verification.labels'
import { paymentLocation } from '~/features/verification/verification.routes'

const props = defineProps<{ context: string; contextId: number | null }>()

const verification = useVerificationStore()
const { t, locale } = useI18n()
const { isRtl } = useLocale()

const payment = computed(() => latestPayment(verification.overview))
const receiptOpen = ref(false)

const amount = computed(() => {
  const current = payment.value
  if (current !== null) {
    return moneyText(t, current.amount, current.currency, locale.value)
  }
  const settings = verification.settings
  return settings === null ? '' : moneyText(t, feeFor(settings, props.context), settings.currency, locale.value)
})

const visible = computed(() => payment.value !== null || !verification.verified)

const canPay = computed(() => {
  const status = payment.value?.status
  if (props.contextId === null || status === 'submitted' || status === 'approved') {
    return false
  }
  return (
    status === 'rejected'
    || verification.overview.notices.some((notice) => notice.kind === 'dataConfirmed' || notice.kind === 'payment')
  )
})

const payRoute = computed(() =>
  props.contextId === null ? null : paymentLocation({ context: props.context, contextId: props.contextId }),
)

const chevron = computed(() => (isRtl.value ? mdiChevronLeft : mdiChevronRight))
</script>

<template>
  <AppSectionCard v-if="visible">
    <template #header>
      <h2 class="x10-fee__title flex-grow-1">{{ t('paymentTitle') }}</h2>
      <AppStatusChip
        v-if="payment"
        :label="t(PAYMENT_STATUS_LABELS[payment.status])"
        :tone="PAYMENT_STATUS_TONES[payment.status]"
      />
      <AppStatusChip v-else :label="t('financeFeeNotPaid')" tone="neutral" />
    </template>

    <div v-if="amount">
      <p class="x10-fee__label">{{ t('paymentAmount') }}</p>
      <p class="x10-fee__amount">{{ amount }}</p>
    </div>

    <p v-if="payment?.status === 'submitted'" class="x10-fee__note">{{ t('paymentUnderReview') }}</p>
    <p v-else-if="payment?.status === 'rejected' && payment.rejectReason" class="x10-fee__note x10-fee__note--error">
      {{ t('financeFeeRejected', { reason: payment.rejectReason }) }}
    </p>

    <div v-if="payment">
      <AppInfoRow v-if="payment.method" :label="t('paymentMethodTitle')" :value="t(PAYMENT_METHOD_LABELS[payment.method])" />
      <AppInfoRow v-if="payment.reference" :label="t('financeOperationNumber')" :value="payment.reference" ltr />
    </div>

    <template v-if="payment?.receiptUrl">
      <template v-if="payment.status === 'submitted'">
        <p class="x10-fee__label">{{ t('paymentReceipt') }}</p>
        <button type="button" class="x10-fee__preview" :aria-label="t('financeOpenReceipt')" @click="receiptOpen = true">
          <AppAuthImage :url="payment.receiptUrl" :cache-key="`receipt-${payment.id}`" :radius="14" />
        </button>
      </template>
      <button v-else type="button" class="x10-fee__receipt d-flex align-center ga-3" @click="receiptOpen = true">
        <v-icon :icon="mdiImageOutline" size="20" color="on-primary-container" />
        <span class="flex-grow-1 text-start">{{ t('paymentReceipt') }}</span>
        <v-icon :icon="chevron" size="18" color="ink-muted" />
      </button>
    </template>

    <v-btn v-if="canPay && payRoute" :to="payRoute" height="44" block>
      {{ payment?.status === 'rejected' ? t('paymentUploadAgain') : t('payRegistrationFee') }}
    </v-btn>

    <v-dialog v-if="payment?.receiptUrl" v-model="receiptOpen" max-width="560">
      <v-card :aria-label="t('paymentReceipt')">
        <AppAuthImage :url="payment.receiptUrl" :cache-key="`receipt-${payment.id}`" :height="520" :cover="false" />
        <v-card-actions>
          <v-btn variant="text" color="primary" height="40" @click="receiptOpen = false">{{ t('close') }}</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </AppSectionCard>
</template>

<style scoped>
.x10-fee__title {
  font-size: 1rem;
  font-weight: 800;
}

.x10-fee__label {
  color: rgb(var(--v-theme-ink-muted));
  font-size: 0.75rem;
}

.x10-fee__amount {
  font-size: 1.5rem;
  font-weight: 800;
  line-height: 1.3;
}

.x10-fee__note {
  padding: 10px 12px;
  border-radius: 12px;
  background-color: rgb(var(--v-theme-surface-low));
  color: rgb(var(--v-theme-ink-secondary));
  font-size: 0.8125rem;
  line-height: 1.7;
}

.x10-fee__note--error {
  background-color: rgb(var(--v-theme-error-container));
  color: rgb(var(--v-theme-on-error-container));
}

.x10-fee__preview {
  display: block;
  width: 100%;
  height: 120px;
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: 14px;
  background-color: rgb(var(--v-theme-surface-high));
  cursor: zoom-in;
}

.x10-fee__receipt {
  width: 100%;
  padding: 10px 12px;
  border: 0;
  border-radius: 12px;
  background-color: rgb(var(--v-theme-surface-low));
  color: rgb(var(--v-theme-on-surface));
  font: inherit;
  font-size: 0.875rem;
  font-weight: 700;
  cursor: pointer;
}

.x10-fee__preview:focus-visible,
.x10-fee__receipt:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}
</style>
