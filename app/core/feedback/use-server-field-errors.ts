import { fieldError } from '~/core/errors/failures'
import type { Failure } from '~/core/errors/failures'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'

export const useServerFieldErrors = () => {
  const errors = ref<Record<string, string>>({})
  const { showFailure } = useFailureFeedback()

  const serverError = (field: string) => errors.value[field] ?? null

  const clearServerError = (field: string) => {
    if (field in errors.value) {
      const { [field]: _removed, ...rest } = errors.value
      errors.value = rest
    }
  }

  const clearServerErrors = () => {
    errors.value = {}
  }

  const handleFailure = (failure: Failure, fields: readonly string[]) => {
    const found = Object.fromEntries(
      fields.flatMap((field) => {
        const message = fieldError(failure, field)
        return message === null ? [] : [[field, message]]
      }),
    )
    if (Object.keys(found).length > 0) {
      errors.value = found
      return
    }
    showFailure(failure)
  }

  return { errors, serverError, clearServerError, clearServerErrors, handleFailure }
}
