import { describe, expect, it } from 'vitest'
import { networkFailure, validationFailure } from '~/core/errors/failures'
import { useServerFieldErrors } from '~/core/feedback/use-server-field-errors'
import { useSnackbar } from '~/core/feedback/use-snackbar'

describe('useServerFieldErrors', () => {
  it('shows field errors returned by the server', () => {
    const form = useServerFieldErrors()
    form.handleFailure(validationFailure({ email: ['taken'], other: ['x'] }), ['email', 'phone'])

    expect(form.serverError('email')).toBe('taken')
    expect(form.serverError('other')).toBeNull()

    form.clearServerError('email')
    expect(form.serverError('email')).toBeNull()
  })

  it('falls back to a snackbar when no field matches', () => {
    const snackbar = useSnackbar()
    snackbar.hide()
    useServerFieldErrors().handleFailure(networkFailure(), ['email'])

    expect(snackbar.current.value?.tone).toBe('error')
    expect(snackbar.current.value?.text).toBe(useNuxtApp().$i18n.t('errorNetwork'))
  })
})
