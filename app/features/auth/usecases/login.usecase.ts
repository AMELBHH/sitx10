import type { AuthService } from '~/features/auth/services/auth.service'

export const createLoginUseCase = (service: AuthService) => (input: { email: string; password: string }) =>
  service.login(input.email.trim(), input.password)
