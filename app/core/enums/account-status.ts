import { fromApi } from '~/core/enums/from-api'

export const ACCOUNT_STATUSES = ['pending', 'active', 'suspended', 'rejected', 'unknown'] as const
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number]

export const accountStatusFromApi = (value: unknown): AccountStatus => fromApi(ACCOUNT_STATUSES, value, 'unknown')

export const isAccountVerified = (status: AccountStatus) => status === 'active'
