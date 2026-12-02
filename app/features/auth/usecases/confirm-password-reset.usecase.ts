import type { AuthService } from '~/features/auth/services/auth.service'
import { normalizePhone } from '~/features/auth/usecases/normalize-phone'

export const createConfirmPasswordResetUseCase =
  (service: AuthService) => (input: { phone: string; otp: string; newPassword: string }) =>
    service.confirmPasswordReset(normalizePhone(input.phone), input.otp.trim(), input.newPassword)
