import { APP_CONSTANTS } from '~/core/constants/app-constants'

const ALGERIAN_MOBILE = /^(?:\+213|00213|0)[567]\d{8}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DIGITS_ONLY = /^\d+$/
const SEPARATORS = /[\s\-().]/g

export const isAlgerianMobile = (value: string) => ALGERIAN_MOBILE.test(value.replace(SEPARATORS, ''))

export const isEmail = (value: string) => EMAIL.test(value.trim())

export const isStrongPassword = (value: string) => value.length >= 8 && !DIGITS_ONLY.test(value)

export const isOtp = (value: string) => value.length === APP_CONSTANTS.otpLength && DIGITS_ONLY.test(value)
