import { describe, expect, it } from 'vitest'
import { failureMessage } from '~/core/errors/failure-message'
import { networkFailure, throttledFailure, unauthorizedFailure } from '~/core/errors/failures'

const t: Parameters<typeof failureMessage>[0] = (key, named, plural) => useNuxtApp().$i18n.t(key, named, plural)

describe('failureMessage', () => {

  it('uses the plural form of the throttled message', () => {
    expect(failureMessage(t, throttledFailure('', 1))).toContain('ثانية واحدة')
    expect(failureMessage(t, throttledFailure('', 5))).toContain('5')
    expect(failureMessage(t, throttledFailure())).toBe(t('errorThrottledGeneric', {}, 1))
  })

  it('separates wrong credentials from an expired session', () => {
    expect(failureMessage(t, unauthorizedFailure('authentication_failed'))).toBe(t('errorInvalidCredentials', {}, 1))
    expect(failureMessage(t, unauthorizedFailure('token_not_valid'))).toBe(t('errorSessionExpired', {}, 1))
  })

  it('translates network failures', () => {
    expect(failureMessage(t, networkFailure())).toBe(t('errorNetwork', {}, 1))
  })
})
