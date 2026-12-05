import type { ChipTone } from '~/core/theme/tones'
import type { PaymentMethod, PaymentStatus } from '~/features/verification/types/verification.types'

export const PAYMENT_METHOD_LABELS: Readonly<Record<PaymentMethod, string>> = {
  baridiMob: 'paymentMethodBaridiMob',
  postOffice: 'paymentMethodPostOffice',
  bankTransfer: 'paymentMethodBankTransfer',
}

export const PAYMENT_STATUS_LABELS: Readonly<Record<PaymentStatus, string>> = {
  submitted: 'paymentStatusSubmitted',
  approved: 'paymentStatusApproved',
  rejected: 'paymentStatusRejected',
  unknown: 'paymentStatusSubmitted',
}

export const PAYMENT_STATUS_TONES: Readonly<Record<PaymentStatus, ChipTone>> = {
  submitted: 'info',
  approved: 'success',
  rejected: 'error',
  unknown: 'neutral',
}
