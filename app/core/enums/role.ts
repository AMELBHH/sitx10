import { fromApi } from '~/core/enums/from-api'

export const ROLES = ['contentCreator', 'brand', 'freelancer', 'management', 'unknown'] as const
export type Role = (typeof ROLES)[number]

export const ROLE_STATES = ['active', 'pendingApproval', 'suspended', 'revoked', 'unknown'] as const
export type RoleState = (typeof ROLE_STATES)[number]

export const roleFromApi = (value: unknown): Role => fromApi(ROLES, value, 'unknown')

export const roleStateFromApi = (value: unknown): RoleState => fromApi(ROLE_STATES, value, 'unknown')
