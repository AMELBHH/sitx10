import { describe, expect, it } from 'vitest'
import { accountStatusFromApi, isAccountVerified } from '~/core/enums/account-status'
import { roleFromApi } from '~/core/enums/role'
import { isVerificationTerminal, isVerificationWaiting, verificationStatusFromApi } from '~/core/enums/verification-status'

describe('enums', () => {
  it('fall back to unknown', () => {
    expect(roleFromApi('admin')).toBe('unknown')
    expect(roleFromApi('brand')).toBe('brand')
    expect(accountStatusFromApi(null)).toBe('unknown')
    expect(isAccountVerified(accountStatusFromApi('active'))).toBe(true)
  })

  it('group verification statuses', () => {
    expect(isVerificationWaiting(verificationStatusFromApi('underReview'))).toBe(true)
    expect(isVerificationTerminal('rejected')).toBe(true)
    expect(isVerificationWaiting('draft')).toBe(false)
  })
})
