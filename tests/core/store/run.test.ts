import { describe, expect, it } from 'vitest'
import { networkFailure } from '~/core/errors/failures'
import { useRequestState } from '~/core/store/run'
import { err, ok } from '~/core/utils/result'

describe('useRequestState', () => {
  it('applies the value on success', async () => {
    const state = useRequestState<'load'>()
    let value = 0

    await state.run('load', async () => ok(4), (result) => {
      value = result
    })

    expect(value).toBe(4)
    expect(state.didSucceed('load')).toBe(true)
  })

  it('keeps the failure and ignores calls while loading', async () => {
    const state = useRequestState<'load' | 'save'>()
    let release = () => {}
    const pending = state.run('load', () => new Promise((resolve) => {
      release = () => resolve(err(networkFailure()))
    }))

    expect(state.isLoadingFor('load')).toBe(true)
    await state.run('save', async () => ok(1))
    expect(state.action.value).toBe('load')

    release()
    await pending
    expect(state.status.value).toBe('failure')
    expect(state.failure.value?.kind).toBe('network')
  })
})
