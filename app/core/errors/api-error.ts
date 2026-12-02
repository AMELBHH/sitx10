export type ApiErrorDetails = Readonly<Record<string, unknown>>

export type ApiError = {
  readonly code: string
  readonly message: string
  readonly details: ApiErrorDetails
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export const parseApiError = (data: unknown): ApiError => {
  if (isRecord(data) && isRecord(data.error)) {
    const { code, message, details } = data.error
    return {
      code: typeof code === 'string' ? code : 'unknown',
      message: typeof message === 'string' ? message : '',
      details: isRecord(details) ? details : {},
    }
  }
  return { code: 'unknown', message: 'Unexpected server response', details: {} }
}
