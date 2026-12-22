import type { ApiClient } from '~/core/api/api-client'
import { ApiEndpoints } from '~/core/api/endpoints'
import type { TokenStorage } from '~/core/auth/token-storage'
import type { Role } from '~/core/enums/role'
import { guard } from '~/core/utils/result'
import type { Result } from '~/core/utils/result'
import { authResponseSchema, registerResponseSchema, userSchema } from '~/features/auth/services/auth.schemas'
import type { AuthSession, User } from '~/features/auth/types/auth.types'

export type RegisterInput = {
  readonly fullName: string
  readonly email: string
  readonly phone: string
  readonly password: string
}

export type AuthService = ReturnType<typeof createAuthService>

export const createAuthService = (api: ApiClient, tokens: TokenStorage) => {
  const startSession = (data: unknown): AuthSession => {
    const { access, refresh, session } = authResponseSchema.parse(data)
    tokens.saveTokens({ access, refresh })
    return session
  }

  return {
    register: (input: RegisterInput): Promise<Result<string>> =>
      guard(async () => {
        const data = await api.post(ApiEndpoints.register, { auth: false, body: input })
        return registerResponseSchema.parse(data).registrationToken
      }),

    verifyPhone: (registrationToken: string, otp: string): Promise<Result<void>> =>
      guard(async () => {
        await api.post(ApiEndpoints.verifyPhone, { auth: false, body: { registrationToken, otp } })
      }),

    resendOtp: (registrationToken: string): Promise<Result<void>> =>
      guard(async () => {
        await api.post(ApiEndpoints.resendOtp, { auth: false, body: { registrationToken } })
      }),

    selectRole: (registrationToken: string, role: Role): Promise<Result<AuthSession>> =>
      guard(async () => startSession(await api.post(ApiEndpoints.selectRole, { auth: false, body: { registrationToken, role } }))),

    login: (email: string, password: string): Promise<Result<AuthSession>> =>
      guard(async () => startSession(await api.post(ApiEndpoints.login, { auth: false, body: { email, password } }))),

    requestPasswordReset: (phone: string): Promise<Result<void>> =>
      guard(async () => {
        await api.post(ApiEndpoints.passwordResetRequest, { auth: false, body: { phone } })
      }),

    confirmPasswordReset: (phone: string, otp: string, newPassword: string): Promise<Result<void>> =>
      guard(async () => {
        await api.post(ApiEndpoints.passwordResetConfirm, { auth: false, body: { phone, otp, newPassword } })
        tokens.clear()
      }),

    getCurrentUser: (): Promise<Result<User>> => guard(async () => userSchema.parse(await api.get(ApiEndpoints.me))),

    hasSession: () => tokens.hasSession(),

    logout: () => {
      const refresh = tokens.refresh()
      tokens.clear()
      if (refresh) {
        api.post(ApiEndpoints.logout, { auth: false, body: { refresh } }).catch(() => undefined)
      }
    },
  }
}
