import type { AccountStatus } from '~/core/enums/account-status'
import type { Role, RoleState } from '~/core/enums/role'

export type AuthSession = {
  readonly role: Role
  readonly roleState: RoleState
  readonly status: AccountStatus
}

export type User = {
  readonly id: number
  readonly fullName: string
  readonly email: string
  readonly phone: string
  readonly role: Role
  readonly roleState: RoleState
  readonly status: AccountStatus
}

export const AUTH_ACTIONS = [
  'checkSession',
  'login',
  'register',
  'verifyPhone',
  'resendOtp',
  'selectRole',
  'requestPasswordReset',
  'confirmPasswordReset',
  'sessionEnded',
] as const
export type AuthAction = (typeof AUTH_ACTIONS)[number]
