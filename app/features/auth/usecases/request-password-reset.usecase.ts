import type { AuthService } from '~/features/auth/services/auth.service'
import { normalizePhone } from '~/features/auth/usecases/normalize-phone'

export const createRequestPasswordResetUseCase = (service: AuthService) => (phone: string) =>
  service.requestPasswordReset(normalizePhone(phone))
