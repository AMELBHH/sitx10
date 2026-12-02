import type { CorrectionTarget, PaymentTarget } from '~/features/verification/types/verification.types'

export const VerificationRoutes = {
  payment: '/verification/payment',
  correction: '/verification/correction',
  call: '/verification/call',
  editRequests: '/verification/edit-requests',
} as const

export const paymentLocation = (target: PaymentTarget) => ({
  path: VerificationRoutes.payment,
  query: { context: target.context, contextId: String(target.contextId) },
})

export const correctionLocation = (target: CorrectionTarget) => ({
  path: VerificationRoutes.correction,
  query: { context: target.context, contextId: String(target.contextId), field: target.field },
})
