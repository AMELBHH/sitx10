const normalize = (value: unknown): unknown => {
  if (value instanceof Date) {
    return `date:${value.getTime()}`
  }
  if (Array.isArray(value)) {
    return value.map(normalize)
  }
  if (typeof value === 'object' && value !== null) {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, normalize((value as Record<string, unknown>)[key])]),
    )
  }
  return value
}

export const deepEqual = (a: unknown, b: unknown) => JSON.stringify(normalize(a)) === JSON.stringify(normalize(b))
