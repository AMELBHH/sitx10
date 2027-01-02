import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { jsonDate, jsonDouble, jsonEnum, jsonInt, jsonMaybeBool, jsonString } from '~/core/utils/schema'
import { appendPage, hasMore, paginated } from '~/core/utils/pagination'

describe('json helpers', () => {
  it('read loose values safely', () => {
    expect(jsonString.parse(null)).toBe('')
    expect(jsonInt.parse('12')).toBe(12)
    expect(jsonInt.parse('x')).toBe(0)
    expect(jsonDouble.parse('1.5')).toBe(1.5)
    expect(jsonDouble.parse(null)).toBeNull()
    expect(jsonDate.parse('2026-10-28')).toBeInstanceOf(Date)
    expect(jsonDate.parse('nope')).toBeNull()
    expect(jsonEnum(['a', 'b', 'unknown'], 'unknown').parse('c')).toBe('unknown')
  })

  it('keep an unanswered yes or no as null', () => {
    expect(jsonMaybeBool.parse(true)).toBe(true)
    expect(jsonMaybeBool.parse(false)).toBe(false)
    expect(jsonMaybeBool.parse(null)).toBeNull()
    expect(jsonMaybeBool.parse(undefined)).toBeNull()
    expect(jsonMaybeBool.parse('yes')).toBeNull()
  })

  it('accept missing keys', () => {
    const schema = z.object({ name: jsonString, count: jsonInt, price: jsonDouble, at: jsonDate })
    expect(schema.parse({})).toEqual({ name: '', count: 0, price: null, at: null })
  })
})

describe('paginated', () => {
  const schema = paginated(z.object({ id: z.number() }))

  it('parses a page and appends the next one', () => {
    const first = schema.parse({ count: 3, next: 'p2', previous: null, results: [{ id: 1 }, { id: 2 }] })
    const second = schema.parse({ count: 3, next: null, previous: 'p1', results: [{ id: 3 }] })

    expect(hasMore(first)).toBe(true)
    const all = appendPage(first, second)
    expect(all.items.map((item) => item.id)).toEqual([1, 2, 3])
    expect(hasMore(all)).toBe(false)
  })
})
