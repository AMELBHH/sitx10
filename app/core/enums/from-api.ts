export const fromApi = <const T extends readonly string[]>(values: T, value: unknown, fallback: T[number]): T[number] =>
  values.includes(value as T[number]) ? (value as T[number]) : fallback
