import { describe, expect, it } from 'vitest'
import { toFailure } from '~/core/errors/error-mapper'
import { fieldError, missingDocuments } from '~/core/errors/failures'
import { apiErrorBody, fetchError } from '../fetch-error'

describe('toFailure', () => {
  it('maps a request without response to a network failure', () => {
    expect(toFailure(fetchError()).kind).toBe('network')
  })

  it('maps validation errors with their details', () => {
    const failure = toFailure(
      fetchError(400, apiErrorBody('validation_failed', 'bad', { email: ['taken'], documents: { missing: ['idFront'] } })),
    )
    expect(failure.kind).toBe('validation')
    expect(fieldError(failure, 'email')).toBe('taken')
    expect(missingDocuments(failure)).toEqual(['idFront'])
  })

  it('maps the auth codes to unauthorized', () => {
    for (const code of ['not_authenticated', 'token_not_valid', 'authentication_failed']) {
      expect(toFailure(fetchError(401, apiErrorBody(code)))).toMatchObject({ kind: 'unauthorized', code })
    }
  })

  it('reads the current status of a conflict', () => {
    expect(toFailure(fetchError(409, apiErrorBody('conflict', '', { status: 'submitted' })))).toMatchObject({
      kind: 'conflict',
      currentStatus: 'submitted',
    })
  })

  it('reads retry-after from the header, then from the message', () => {
    expect(toFailure(fetchError(429, apiErrorBody('throttled'), { 'retry-after': '12' }))).toMatchObject({
      retryAfter: 12,
    })
    expect(toFailure(fetchError(429, apiErrorBody('throttled', 'Expected available in 7 seconds.')))).toMatchObject({
      retryAfter: 7,
    })
  })

  it('maps unknown codes and other errors to server failures', () => {
    expect(toFailure(fetchError(500, apiErrorBody('boom')))).toMatchObject({ kind: 'server', code: 'boom' })
    expect(toFailure(new TypeError('x'))).toMatchObject({ kind: 'server', code: 'unknown' })
  })
})
