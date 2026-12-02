export const fetchError = (status?: number, data?: unknown, headers: Record<string, string> = {}) =>
  Object.assign(new Error('fetch failed'), {
    name: 'FetchError',
    response: status === undefined ? undefined : new Response(null, { status, headers }),
    data,
  })

export const apiErrorBody = (code: string, message = '', details: Record<string, unknown> = {}) => ({
  error: { code, message, details },
})
