import type { Role } from '~/core/enums/role'
import { validationFailure } from '~/core/errors/failures'
import { err } from '~/core/utils/result'
import type { Result } from '~/core/utils/result'
import type { AuthService } from '~/features/auth/services/auth.service'
import type { AuthSession } from '~/features/auth/types/auth.types'

export const SELECTABLE_ROLES: readonly Role[] = ['contentCreator', 'brand', 'freelancer']

const NOT_SELECTABLE = 'Role is not selectable at registration'

export const createSelectRoleUseCase =
  (service: AuthService) =>
  async (input: { registrationToken: string; role: Role }): Promise<Result<AuthSession>> => {
    if (!SELECTABLE_ROLES.includes(input.role)) {
      return err(validationFailure({ role: NOT_SELECTABLE }, NOT_SELECTABLE))
    }
    return service.selectRole(input.registrationToken, input.role)
  }
