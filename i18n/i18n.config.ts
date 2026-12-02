const arabicPlural = (choice: number): number => {
  if (choice === 1) {
    return 0
  }
  if (choice === 2) {
    return 1
  }
  const rest = choice % 100
  if (rest >= 3 && rest <= 10) {
    return 2
  }
  if (rest >= 11 && rest <= 99) {
    return 3
  }
  return 4
}

export default defineI18nConfig(() => ({
  legacy: false,
  fallbackLocale: 'ar',
  missingWarn: false,
  fallbackWarn: false,
  pluralRules: {
    ar: arabicPlural,
  },
}))
