import { describe, expect, it } from 'vitest'
import { guard } from '~/core/utils/result'
import { fetchError } from '../fetch-error'

describe('guard', () => {
  it('wraps a value', async () => {
    await expect(guard(async () => 3)).resolves.toEqual({ ok: true, value: 3 })
  })

  it('turns errors into failures', async () => {
    const result = await guard(async () => {
      throw fetchError()
    })
    expect(result.ok ? null : result.failure.kind).toBe('network')
  })
})
