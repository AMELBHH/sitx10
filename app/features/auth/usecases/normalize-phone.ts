const PHONE_SEPARATORS = /[\s\-().]/g

export const normalizePhone = (phone: string) => phone.trim().replace(PHONE_SEPARATORS, '')
