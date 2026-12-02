import type { ApiErrorDetails } from '~/core/errors/api-error'

type FailureBase = {
  readonly code: string
  readonly message: string
}

export type NetworkFailure = FailureBase & { readonly kind: 'network' }
export type ValidationFailure = FailureBase & { readonly kind: 'validation'; readonly details: ApiErrorDetails }
export type UnauthorizedFailure = FailureBase & { readonly kind: 'unauthorized' }
export type PermissionFailure = FailureBase & { readonly kind: 'permission' }
export type NotFoundFailure = FailureBase & { readonly kind: 'notFound' }
export type ConflictFailure = FailureBase & { readonly kind: 'conflict'; readonly currentStatus: string | null }
export type ThrottledFailure = FailureBase & { readonly kind: 'throttled'; readonly retryAfter: number | null }
export type ServerFailure = FailureBase & { readonly kind: 'server'; readonly details: ApiErrorDetails }

export type Failure =
  | NetworkFailure
  | ValidationFailure
  | UnauthorizedFailure
  | PermissionFailure
  | NotFoundFailure
  | ConflictFailure
  | ThrottledFailure
  | ServerFailure

export const networkFailure = (): NetworkFailure => ({ kind: 'network', code: 'network', message: '' })

export const validationFailure = (details: ApiErrorDetails = {}, message = ''): ValidationFailure => ({
  kind: 'validation',
  code: 'validation_failed',
  message,
  details,
})

export const unauthorizedFailure = (code = 'unknown', message = ''): UnauthorizedFailure => ({
  kind: 'unauthorized',
  code,
  message,
})

export const permissionFailure = (message = ''): PermissionFailure => ({
  kind: 'permission',
  code: 'permission_denied',
  message,
})

export const notFoundFailure = (message = ''): NotFoundFailure => ({ kind: 'notFound', code: 'not_found', message })

export const conflictFailure = (message = '', currentStatus: string | null = null): ConflictFailure => ({
  kind: 'conflict',
  code: 'conflict',
  message,
  currentStatus,
})

export const throttledFailure = (message = '', retryAfter: number | null = null): ThrottledFailure => ({
  kind: 'throttled',
  code: 'throttled',
  message,
  retryAfter,
})

export const serverFailure = ({
  code = 'unknown',
  message = '',
  details = {},
}: { code?: string; message?: string; details?: ApiErrorDetails } = {}): ServerFailure => ({
  kind: 'server',
  code,
  message,
  details,
})

export const fieldError = (failure: Failure | null, field: string): string | null => {
  if (failure?.kind !== 'validation') {
    return null
  }
  const value = failure.details[field]
  if (Array.isArray(value)) {
    return value.length > 0 ? String(value[0]) : null
  }
  return typeof value === 'string' ? value : null
}

export const missingIn = (failure: Failure | null, field: string): string[] => {
  if (failure?.kind !== 'validation') {
    return []
  }
  const value = failure.details[field]
  if (typeof value === 'object' && value !== null && 'missing' in value && Array.isArray(value.missing)) {
    return value.missing.map(String)
  }
  return []
}

export const missingDocuments = (failure: Failure | null): string[] => missingIn(failure, 'documents')
