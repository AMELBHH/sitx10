import { z } from 'zod'
import { ACCOUNT_STATUSES } from '~/core/enums/account-status'
import { ROLE_STATES, ROLES } from '~/core/enums/role'
import { jsonEnum, jsonString } from '~/core/utils/schema'

const role = jsonEnum(ROLES, 'unknown')
const roleState = jsonEnum(ROLE_STATES, 'unknown')
const accountStatus = jsonEnum(ACCOUNT_STATUSES, 'unknown')

export const authResponseSchema = z
  .object({
    access: z.string(),
    refresh: z.string(),
    role,
    roleState,
    accountStatus,
  })
  .transform((json) => ({
    access: json.access,
    refresh: json.refresh,
    session: { role: json.role, roleState: json.roleState, status: json.accountStatus },
  }))

export const userSchema = z.object({
  id: z.number(),
  fullName: jsonString,
  email: jsonString,
  phone: jsonString,
  role,
  roleState,
  status: accountStatus,
})

export const registerResponseSchema = z.object({ registrationToken: z.string() })
