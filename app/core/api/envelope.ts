export const unwrapEnvelope = (body: unknown): unknown => {
  if (typeof body === 'object' && body !== null && 'success' in body && body.success === true && 'data' in body) {
    return body.data
  }
  return body
}
