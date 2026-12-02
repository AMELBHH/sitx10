import type { AuthService } from '~/features/auth/services/auth.service'

export const createVerifyPhoneUseCase =
  (service: AuthService) => (input: { registrationToken: string; otp: string }) =>
    service.verifyPhone(input.registrationToken, input.otp.trim())
