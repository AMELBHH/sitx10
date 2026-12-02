import type { ApiError } from '~/core/errors/api-error'

export abstract class AppException extends Error {}

export class ServerException extends AppException {
  readonly statusCode: number | null
  readonly error: ApiError
  readonly retryAfter: number | null

  constructor(statusCode: number | null, error: ApiError, retryAfter: number | null = null) {
    super(error.message)
    this.name = 'ServerException'
    this.statusCode = statusCode
    this.error = error
    this.retryAfter = retryAfter
  }
}

export class NetworkException extends AppException {
  constructor() {
    super('network')
    this.name = 'NetworkException'
  }
}

export class UnexpectedException extends AppException {
  constructor(cause: unknown) {
    super('unexpected', { cause })
    this.name = 'UnexpectedException'
  }
}
