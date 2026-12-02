import { defineStore } from 'pinia'
import { useApi } from '~/core/api/use-api'
import { useTokenStorage } from '~/core/auth/use-token-storage'
import { isAccountVerified } from '~/core/enums/account-status'
import { useRequestState } from '~/core/store/run'
import { createAuthService } from '~/features/auth/services/auth.service'
import { createVerificationService } from '~/features/verification/services/verification.service'
import type {
  CallCredentials,
  Correction,
  CorrectionTarget,
  PaymentMethod,
  PaymentSettings,
  PaymentTarget,
  VerificationAction,
  VerificationOverview,
} from '~/features/verification/types/verification.types'

export const useVerificationStore = defineStore('verification', () => {
  const service = createVerificationService(useApi())
  const auth = createAuthService(useApi(), useTokenStorage())

  const request = useRequestState<VerificationAction>()
  const { run } = request

  const overview = shallowRef<VerificationOverview>({ notices: [], payments: [], unlocks: [] })
  const verified = ref(false)
  const settings = shallowRef<PaymentSettings | null>(null)
  const method = ref<PaymentMethod>('baridiMob')
  const receipt = shallowRef<File | null>(null)
  const call = shallowRef<CallCredentials | null>(null)

  const loadOverview = () =>
    run(
      'loadOverview',
      async () => {
        const result = await service.loadOverview()
        const user = result.ok ? await auth.getCurrentUser() : null
        if (user?.ok) {
          verified.value = isAccountVerified(user.value.status)
        }
        return result
      },
      (value) => {
        overview.value = value
      },
    )

  const loadPaymentSettings = () =>
    run('loadSettings', service.getPaymentSettings, (value) => {
      settings.value = value
    })

  const chooseReceipt = (file: File) => {
    receipt.value = file
  }

  const submitPayment = (target: PaymentTarget, reference = '') => {
    const file = receipt.value
    if (file === null) {
      return Promise.resolve()
    }
    return run(
      'submitPayment',
      () => service.submitPayment({ target, method: method.value, receipt: file, reference: reference.trim() }),
      () => {
        receipt.value = null
      },
    )
  }

  const submitCorrection = (target: CorrectionTarget, correction: Correction) =>
    run('submitCorrection', () => service.submitCorrection(target, correction))

  const joinCall = (meetingId: number) => {
    call.value = null
    return run('joinCall', () => service.joinCall(meetingId), (value) => {
      call.value = value
    })
  }

  return {
    ...request,
    overview,
    verified,
    settings,
    method,
    receipt,
    call,
    loadOverview,
    loadPaymentSettings,
    chooseReceipt,
    submitPayment,
    submitCorrection,
    joinCall,
  }
})
