export const percentOf = (text: string) => {
  const value = Number.parseFloat(text)
  return Number.isNaN(value) ? 0 : value
}

export const percentText = (value: number) => String(value)

export const isFullPercent = (total: number) => Math.abs(total - 100) <= 0.01
