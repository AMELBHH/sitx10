import type { AuthService, RegisterInput } from '~/features/auth/services/auth.service'
import { normalizePhone } from '~/features/auth/usecases/normalize-phone'

export const createRegisterUseCase = (service: AuthService) => (input: RegisterInput) =>
  service.register({
    fullName: input.fullName.trim(),
    email: input.email.trim(),
    phone: normalizePhone(input.phone),
    password: input.password,
  })
