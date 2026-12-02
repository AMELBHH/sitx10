import type { SessionEvents } from '~/core/session/session-events'

export const useSessionEvents = (): SessionEvents => useNuxtApp().$session
