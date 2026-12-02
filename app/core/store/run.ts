import type { Failure } from '~/core/errors/failures'
import type { Result } from '~/core/utils/result'

export type RequestStatus = 'idle' | 'loading' | 'success' | 'failure'

export const useRequestState = <A extends string>() => {
  const action = ref<A | null>(null) as Ref<A | null>
  const status = ref<RequestStatus>('idle')
  const failure = shallowRef<Failure | null>(null)

  const isLoading = computed(() => status.value === 'loading')
  const isLoadingFor = (value: A) => isLoading.value && action.value === value
  const didSucceed = (value: A) => action.value === value && status.value === 'success'

  const run = async <T>(value: A, request: () => Promise<Result<T>>, onSuccess: (result: T) => void = () => {}) => {
    if (isLoading.value) {
      return
    }
    action.value = value
    status.value = 'loading'
    failure.value = null

    const result = await request()

    if (result.ok) {
      onSuccess(result.value)
      status.value = 'success'
      return
    }
    failure.value = result.failure
    status.value = 'failure'
  }

  const reset = () => {
    action.value = null
    status.value = 'idle'
    failure.value = null
  }

  return { action, status, failure, isLoading, isLoadingFor, didSucceed, run, reset }
}
