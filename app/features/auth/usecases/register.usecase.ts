import type { AuthService, RegisterInput } from '~/features/auth/services/auth.service'
import { normalizePhone } from '~/features/auth/usecases/normalize-phone'

export const createRegisterUseCase = (service: AuthService) => (input: RegisterInput) =>
  service.register({
    email: input.email.trim(),
    phone: normalizePhone(input.phone),
    password: input.password,
  })
