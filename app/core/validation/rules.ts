import { isAlgerianMobile, isEmail, isStrongPassword } from '~/core/utils/validators'

export type Rule = (value: unknown) => true | string

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

const raw = (value: unknown) => (typeof value === 'string' ? value : '')

const isWebUrl = (value: string) => {
  try {
    const url = new URL(value)
    return (url.protocol === 'https:' || url.protocol === 'http:') && url.hostname.includes('.')
  }
  catch {
    return false
  }
}

export const createRules = (t: (key: string) => string) => ({
  required: ((value) => (text(value) === '' ? t('fieldRequired') : true)) satisfies Rule,
  url: ((value) => {
    const input = text(value)
    if (input === '') {
      return t('fieldRequired')
    }
    return isWebUrl(input) ? true : t('urlInvalid')
  }) satisfies Rule,
  email: ((value) => {
    const input = text(value)
    if (input === '') {
      return t('emailRequired')
    }
    return isEmail(input) ? true : t('emailInvalid')
  }) satisfies Rule,
  phone: ((value) => {
    const input = text(value)
    if (input === '') {
      return t('phoneRequired')
    }
    return isAlgerianMobile(input) ? true : t('phoneInvalid')
  }) satisfies Rule,
  fullName: ((value) => (text(value).length < 3 ? t('fullNameRequired') : true)) satisfies Rule,
  password: ((value) => (raw(value) === '' ? t('passwordRequired') : true)) satisfies Rule,
  strongPassword: ((value) => {
    const input = raw(value)
    if (input === '') {
      return t('passwordRequired')
    }
    return isStrongPassword(input) ? true : t('passwordWeak')
  }) satisfies Rule,
  sameAs: (other: () => string): Rule => (value) => (raw(value) === other() ? true : t('passwordsDoNotMatch')),
})

export const useRules = () => {
  const { $i18n } = useNuxtApp()
  return createRules((key) => $i18n.t(key))
}
