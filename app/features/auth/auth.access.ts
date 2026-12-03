import type { Role } from '~/core/enums/role'

export const canUseApp = (role: Role) => role === 'contentCreator' || role === 'brand' || role === 'freelancer'
