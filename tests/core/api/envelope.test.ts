import { describe, expect, it } from 'vitest'
import { unwrapEnvelope } from '~/core/api/envelope'

describe('unwrapEnvelope', () => {
  it('returns data from a success envelope', () => {
    expect(unwrapEnvelope({ success: true, data: { id: 1 } })).toEqual({ id: 1 })
  })

  it('leaves other bodies unchanged', () => {
    const body = { success: false, data: 1 }
    expect(unwrapEnvelope(body)).toBe(body)
    expect(unwrapEnvelope([1])).toEqual([1])
  })
})
