import { parseApiError } from '~/core/errors/api-error'
import type { ApiError } from '~/core/errors/api-error'
import { AppException, NetworkException, ServerException, UnexpectedException } from '~/core/errors/exceptions'
import {
  conflictFailure,
  networkFailure,
  notFoundFailure,
  permissionFailure,
  serverFailure,
  throttledFailure,
  unauthorizedFailure,
  validationFailure,
} from '~/core/errors/failures'
import type { Failure } from '~/core/errors/failures'

type FetchFailure = Error & { response?: Response; data?: unknown }

const isFetchFailure = (error: unknown): error is FetchFailure =>
  error instanceof Error && error.name === 'FetchError'

const toNumber = (value: string | null | undefined): number | null => {
  const parsed = Number.parseInt(value ?? '', 10)
  return Number.isNaN(parsed) ? null : parsed
}

const secondsIn = (message: string): number | null => toNumber(/\d+/.exec(message)?.[0])

export const toAppException = (error: unknown): AppException => {
  if (error instanceof AppException) {
    return error
  }
  if (isFetchFailure(error)) {
    const response = error.response
    if (!response) {
      return new NetworkException()
    }
    return new ServerException(
      response.status,
      parseApiError(error.data),
      toNumber(response.headers.get('retry-after')),
    )
  }
  return new UnexpectedException(error)
}

const fromApiError = (error: ApiError, retryAfter: number | null): Failure => {
  switch (error.code) {
    case 'validation_failed':
      return validationFailure(error.details, error.message)
    case 'not_authenticated':
    case 'token_not_valid':
    case 'authentication_failed':
      return unauthorizedFailure(error.code, error.message)
    case 'permission_denied':
      return permissionFailure(error.message)
    case 'not_found':
      return notFoundFailure(error.message)
    case 'conflict':
      return conflictFailure(
        error.message,
        typeof error.details.status === 'string' ? error.details.status : null,
      )
    case 'throttled':
      return throttledFailure(error.message, retryAfter ?? secondsIn(error.message))
    default:
      return serverFailure({ code: error.code, message: error.message, details: error.details })
  }
}

export const exceptionToFailure = (exception: AppException): Failure => {
  if (exception instanceof NetworkException) {
    return networkFailure()
  }
  if (exception instanceof ServerException) {
    return fromApiError(exception.error, exception.retryAfter)
  }
  return serverFailure()
}

export const toFailure = (error: unknown): Failure => exceptionToFailure(toAppException(error))
