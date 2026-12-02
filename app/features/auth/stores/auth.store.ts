import { defineStore } from 'pinia'
import { useApi } from '~/core/api/use-api'
import { useTokenStorage } from '~/core/auth/use-token-storage'
import { APP_CONSTANTS } from '~/core/constants/app-constants'
import type { Role } from '~/core/enums/role'
import { permissionFailure } from '~/core/errors/failures'
import type { SessionEndReason } from '~/core/session/session-events'
import { useSessionEvents } from '~/core/session/use-session-events'
import { useRequestState } from '~/core/store/run'
import { err } from '~/core/utils/result'
import type { Result } from '~/core/utils/result'
import { canUseApp } from '~/features/auth/auth.access'
import { createAuthService } from '~/features/auth/services/auth.service'
import type { RegisterInput } from '~/features/auth/services/auth.service'
import type { AuthAction, User } from '~/features/auth/types/auth.types'
import { createConfirmPasswordResetUseCase } from '~/features/auth/usecases/confirm-password-reset.usecase'
import { createLoginUseCase } from '~/features/auth/usecases/login.usecase'
import { normalizePhone } from '~/features/auth/usecases/normalize-phone'
import { createRegisterUseCase } from '~/features/auth/usecases/register.usecase'
import { createRequestPasswordResetUseCase } from '~/features/auth/usecases/request-password-reset.usecase'
import { createSelectRoleUseCase } from '~/features/auth/usecases/select-role.usecase'
import { createVerifyPhoneUseCase } from '~/features/auth/usecases/verify-phone.usecase'

export const useAuthStore = defineStore('auth', () => {
  const service = createAuthService(useApi(), useTokenStorage())
  const registerUser = createRegisterUseCase(service)
  const loginUser = createLoginUseCase(service)
  const verifyUserPhone = createVerifyPhoneUseCase(service)
  const selectUserRole = createSelectRoleUseCase(service)
  const requestReset = createRequestPasswordResetUseCase(service)
  const confirmReset = createConfirmPasswordResetUseCase(service)

  const request = useRequestState<AuthAction>()
  const { action, status, failure, isLoading, isLoadingFor, didSucceed, run } = request

  const user = shallowRef<User | null>(null)
  const role = ref<Role | null>(null)
  const registrationToken = ref<string | null>(null)
  const registrationPhone = ref<string | null>(null)
  const resetPhone = ref<string | null>(null)
  const otpRound = ref(0)
  const resendAfter = ref(0)
  const sessionEndReason = ref<SessionEndReason | null>(null)

  const clearData = () => {
    user.value = null
    role.value = null
    registrationToken.value = null
    registrationPhone.value = null
    resetPhone.value = null
    otpRound.value = 0
    resendAfter.value = 0
    sessionEndReason.value = null
  }

  const startCooldown = (seconds: number = APP_CONSTANTS.otpResendCooldownSeconds) => {
    otpRound.value += 1
    resendAfter.value = seconds
  }

  const checkSession = async () => {
    action.value = 'checkSession'
    status.value = 'loading'
    failure.value = null

    const signedOut = () => {
      clearData()
      action.value = 'checkSession'
      status.value = 'success'
    }

    if (!service.hasSession()) {
      signedOut()
      return
    }

    const result = await service.getCurrentUser()
    if (result.ok && canUseApp(result.value.role)) {
      user.value = result.value
      role.value = result.value.role
      status.value = 'success'
      return
    }
    if (result.ok || result.failure.kind === 'unauthorized' || result.failure.kind === 'permission') {
      service.logout()
      signedOut()
      return
    }
    failure.value = result.failure
    status.value = 'failure'
  }

  const login = (input: { email: string; password: string }) =>
    run(
      'login',
      async () => {
        const result = await loginUser(input)
        if (result.ok && !canUseApp(result.value.role)) {
          service.logout()
          return err(permissionFailure())
        }
        return result
      },
      (session) => {
        role.value = session.role
      },
    )

  const register = (input: RegisterInput) =>
    run('register', () => registerUser(input), (token) => {
      registrationToken.value = token
      registrationPhone.value = normalizePhone(input.phone)
      startCooldown()
    })

  const verifyPhone = async (otp: string) => {
    const token = registrationToken.value
    if (token === null) {
      return
    }
    await run('verifyPhone', () => verifyUserPhone({ registrationToken: token, otp }))
  }

  const resend = async (value: AuthAction, send: () => Promise<Result<void>>, onSuccess: () => void = () => {}) => {
    await run(value, send, () => {
      onSuccess()
      startCooldown()
    })
    const current = failure.value
    if (action.value === value && current?.kind === 'throttled' && current.retryAfter !== null) {
      startCooldown(current.retryAfter)
    }
  }

  const resendOtp = async () => {
    const token = registrationToken.value
    if (token === null) {
      return
    }
    await resend('resendOtp', () => service.resendOtp(token))
  }

  const selectRole = async (value: Role) => {
    const token = registrationToken.value
    if (token === null) {
      return
    }
    await run('selectRole', () => selectUserRole({ registrationToken: token, role: value }), (session) => {
      role.value = session.role
      registrationToken.value = null
      registrationPhone.value = null
    })
  }

  const requestPasswordReset = (phone: string) =>
    resend('requestPasswordReset', () => requestReset(phone), () => {
      resetPhone.value = normalizePhone(phone)
    })

  const confirmPasswordReset = async (input: { otp: string; newPassword: string }) => {
    const phone = resetPhone.value
    if (phone === null) {
      return
    }
    await run('confirmPasswordReset', () => confirmReset({ phone, ...input }), () => {
      resetPhone.value = null
      role.value = null
      user.value = null
    })
  }

  const cancelPasswordReset = () => {
    if (isLoading.value) {
      return
    }
    request.reset()
    resetPhone.value = null
  }

  const logout = () => {
    service.logout()
    request.reset()
    clearData()
  }

  useSessionEvents().on((reason) => {
    if (role.value === null) {
      return
    }
    clearData()
    action.value = 'sessionEnded'
    status.value = 'success'
    failure.value = null
    sessionEndReason.value = reason
  })

  return {
    action,
    status,
    failure,
    isLoading,
    isLoadingFor,
    didSucceed,
    user,
    role,
    registrationToken,
    registrationPhone,
    resetPhone,
    otpRound,
    resendAfter,
    sessionEndReason,
    checkSession,
    login,
    register,
    verifyPhone,
    resendOtp,
    selectRole,
    requestPasswordReset,
    confirmPasswordReset,
    cancelPasswordReset,
    logout,
  }
})
