import type { Failure } from '~/core/errors/failures'

export const SCAN_ERRORS = {
  documentUnrecognized: 'document_unrecognized',
  screenshotUnrecognized: 'screenshot_unrecognized',
  ocrUnavailable: 'ocr_unavailable',
} as const

export const isUnrecognized = (failure: Failure) =>
  failure.code === SCAN_ERRORS.documentUnrecognized || failure.code === SCAN_ERRORS.screenshotUnrecognized

export const isOcrUnavailable = (failure: Failure) => failure.code === SCAN_ERRORS.ocrUnavailable
