import { describe, expect, it } from 'vitest'
import { networkFailure, serverFailure, validationFailure } from '~/core/errors/failures'
import { registrationFailureMessage } from '~/core/errors/registration-failure-message'

const t = (key: string) => key

describe('registrationFailureMessage', () => {
  it('maps file, audience and consent validation errors', () => {
    expect(registrationFailureMessage(t, validationFailure({ file: ['tooLarge'] }))).toBe('fileTooLarge')
    expect(registrationFailureMessage(t, validationFailure({ file: 'badExtension' }))).toBe('fileBadExtension')
    expect(registrationFailureMessage(t, validationFailure({ audience: ['x'] }))).toBe('audienceMustTotal')
    expect(registrationFailureMessage(t, validationFailure({ consents: ['x'] }))).toBe('acceptAllConsents')
  })

  it('maps reading codes and falls back to the generic message', () => {
    expect(registrationFailureMessage(t, serverFailure({ code: 'ocr_unavailable' }))).toBe('ocrUnavailable')
    expect(registrationFailureMessage(t, serverFailure({ code: 'screenshot_wrong_account' }))).toBe(
      'screenshotWrongAccount',
    )
    expect(registrationFailureMessage(t, networkFailure())).toBe('errorNetwork')
    expect(registrationFailureMessage(t, validationFailure({ name: ['x'] }))).toBe('errorValidation')
  })
})
