import type { Failure } from '~/core/errors/failures'

export type Translate = (key: string, named: Record<string, unknown>, plural: number) => string

export const failureMessage = (t: Translate, failure: Failure): string => {
  const plain = (key: string) => t(key, {}, 1)
  switch (failure.kind) {
    case 'network':
      return plain('errorNetwork')
    case 'throttled':
      return failure.retryAfter === null
        ? plain('errorThrottledGeneric')
        : t('errorThrottled', { seconds: failure.retryAfter }, failure.retryAfter)
    case 'unauthorized':
      return plain(failure.code === 'authentication_failed' ? 'errorInvalidCredentials' : 'errorSessionExpired')
    case 'permission':
      return plain('errorPermission')
    case 'notFound':
      return plain('errorNotFound')
    case 'conflict':
      return plain('errorConflict')
    case 'validation':
      return plain('errorValidation')
    case 'server':
      return plain('errorUnexpected')
  }
}
