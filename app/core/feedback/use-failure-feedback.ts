import { failureMessage } from '~/core/errors/failure-message'
import type { Translate } from '~/core/errors/failure-message'
import type { Failure } from '~/core/errors/failures'
import { registrationFailureMessage } from '~/core/errors/registration-failure-message'
import { useSnackbar } from '~/core/feedback/use-snackbar'

export const useFailureFeedback = () => {
  const { $i18n } = useNuxtApp()
  const translate: Translate = (key, named, plural) => $i18n.t(key, named, plural)
  const snackbar = useSnackbar()

  return {
    translate,
    showFailure: (failure: Failure) => snackbar.showError(failureMessage(translate, failure)),
    showRegistrationFailure: (failure: Failure) => snackbar.showError(registrationFailureMessage(translate, failure)),
  }
}
