export type SessionEndReason = 'expired' | 'suspended'

type Listener = (reason: SessionEndReason) => void

export type SessionEvents = {
  readonly on: (listener: Listener) => () => void
  readonly end: (reason: SessionEndReason) => void
}

export const createSessionEvents = (): SessionEvents => {
  const listeners = new Set<Listener>()
  return {
    on: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    end: (reason) => listeners.forEach((listener) => listener(reason)),
  }
}
