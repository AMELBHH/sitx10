type Translate = (key: string, named?: Record<string, unknown>) => string

const latin = (locale: string) => `${locale}-u-nu-latn`

export const formatNumber = (value: number, locale: string, options: Intl.NumberFormatOptions = {}) =>
  new Intl.NumberFormat(latin(locale), options).format(value)

export const formatDate = (value: Date | null, locale: string, options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' }) =>
  value === null ? '' : new Intl.DateTimeFormat(latin(locale), options).format(value)

const toAmount = (value: number | string | null) => {
  if (value === null || value === '') {
    return null
  }
  const amount = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(amount) ? amount : null
}

export const moneyText = (t: Translate, value: number | string | null, currency: string, locale: string) => {
  const amount = toAmount(value)
  if (amount === null) {
    return ''
  }
  const text = formatNumber(amount, locale, { maximumFractionDigits: 2 })
  return currency === '' || currency === 'DZD' ? t('moneyDzd', { amount: text }) : `${text} ${currency}`
}
