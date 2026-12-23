import { failureMessage } from '~/core/errors/failure-message'
import type { Translate } from '~/core/errors/failure-message'
import { fieldError } from '~/core/errors/failures'
import type { Failure } from '~/core/errors/failures'

const FILE_ERRORS: Readonly<Record<string, string>> = {
  badExtension: 'fileBadExtension',
  tooLarge: 'fileTooLarge',
}

const CODE_ERRORS: Readonly<Record<string, string>> = {
  document_unrecognized: 'docUnrecognized',
  screenshot_unrecognized: 'screenshotUnrecognized',
  ocr_unavailable: 'ocrUnavailable',
  screenshot_wrong_platform: 'screenshotWrongPlatform',
  screenshot_wrong_account: 'screenshotWrongAccount',
  link_required: 'regSocialLinkRequired',
  linked_account: 'regSocialLinkedAccount',
  platform_not_supported: 'regSocialPlatformUnsupported',
  phyllo_not_configured: 'regSocialLinkUnavailable',
  phyllo_unavailable: 'regSocialLinkUnavailable',
  phyllo_error: 'regSocialLinkUnavailable',
  link_window_unavailable: 'regSocialLinkUnavailable',
}

const keyFor = (failure: Failure): string | null => {
  if (failure.kind === 'validation') {
    const fileKey = FILE_ERRORS[fieldError(failure, 'file') ?? '']
    if (fileKey) {
      return fileKey
    }
    if (failure.details.audience != null) {
      return 'audienceMustTotal'
    }
    if (failure.details.consents != null) {
      return 'acceptAllConsents'
    }
  }
  return CODE_ERRORS[failure.code] ?? null
}

export const registrationFailureMessage = (t: Translate, failure: Failure): string => {
  const key = keyFor(failure)
  return key ? t(key, {}, 1) : failureMessage(t, failure)
}
