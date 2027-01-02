import { z } from 'zod'
import { fromApi } from '~/core/enums/from-api'

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/

const toNumber = (value: unknown): number | null => {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null
  }
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

export const jsonString = z.unknown().optional().transform((value) => (typeof value === 'string' ? value : ''))

export const jsonInt = z.unknown().optional().transform((value) => {
  const parsed = toNumber(value)
  return parsed === null ? 0 : Math.trunc(parsed)
})

export const jsonDouble = z.unknown().optional().transform(toNumber)

export const jsonDate = z.unknown().optional().transform((value) => {
  if (typeof value !== 'string') {
    return null
  }
  const day = DATE_ONLY.exec(value)
  const date = day ? new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3])) : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
})

export const jsonStrings = z
  .unknown()
  .optional()
  .transform((value) => (Array.isArray(value) ? value.map((item) => String(item)) : []))

export const jsonBool = z.unknown().optional().transform((value) => value === true)

export const jsonMaybeBool = z.unknown().optional().transform((value) => (typeof value === 'boolean' ? value : null))

export const jsonOptionalInt = z
  .unknown()
  .optional()
  .transform((value) => {
    const parsed = toNumber(value)
    return parsed === null ? null : Math.trunc(parsed)
  })

export const jsonText = z
  .unknown()
  .optional()
  .transform((value) => (value === null || value === undefined ? '' : String(value)))

export const formatDay = (date: Date | null): string | null =>
  date === null
    ? null
    : `${String(date.getFullYear()).padStart(4, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export const jsonEnum = <const T extends readonly string[]>(values: T, fallback: T[number]) =>
  z.unknown().optional().transform((value): T[number] => fromApi(values, value, fallback))
