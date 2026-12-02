import { toFailure } from '~/core/errors/error-mapper'
import type { Failure } from '~/core/errors/failures'

export type Result<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly failure: Failure }

export const ok = <T>(value: T): Result<T> => ({ ok: true, value })

export const err = <T = never>(failure: Failure): Result<T> => ({ ok: false, failure })

export const guard = async <T>(action: () => Promise<T>): Promise<Result<T>> => {
  try {
    return ok(await action())
  }
  catch (error) {
    if (import.meta.dev) {
      console.error('guard caught', error)
    }
    return err(toFailure(error))
  }
}
