import { afterEach, describe, expect, it } from 'vitest'
import { openPhylloConnect } from '~/core/social/phyllo-connect'
import type { PhylloSession } from '~/core/social/phyllo-connect'
import { err, ok } from '~/core/utils/result'
import { serverFailure } from '~/core/errors/failures'
import type { RegistrationService } from '~/features/influencer-registration/services/registration.service'
import { socialAccountSchema } from '~/features/influencer-registration/services/registration.schemas'
import { createLinkSocialAccountUseCase } from '~/features/influencer-registration/usecases/link-social-account.usecase'

const session: PhylloSession = { userId: 'user-1', token: 'tok', environment: 'staging', workPlatformId: 'wp-ig' }
const linked = socialAccountSchema.parse({ id: 7, platform: 'instagram', source: 'auto', linked: true, followers: 1200 })

const fakeService = (connect = ok(session)) => {
  const calls: unknown[][] = []
  const service = {
    createConnectSession: async (...args: unknown[]) => {
      calls.push(['session', ...args])
      return connect
    },
    linkSocialAccount: async (...args: unknown[]) => {
      calls.push(['link', ...args])
      return ok(linked)
    },
  } as unknown as RegistrationService
  return { service, calls }
}

const REQUIRED: ReadonlyArray<readonly [string, number]> = [
  ['accountConnected', 3],
  ['accountDisconnected', 3],
  ['tokenExpired', 1],
  ['exit', 2],
  ['connectionFailure', 3],
]

type Handler = (...args: string[]) => void

const installFakeSdk = (script: (handlers: Record<string, Handler>) => void) => {
  const seen: { config: Record<string, unknown> | null } = { config: null }
  window.PhylloConnect = {
    initialize: (config) => {
      seen.config = config as Record<string, unknown>
      const handlers: Record<string, Handler> = {}
      return {
        on: (name: string, handler: Handler) => {
          handlers[name] = handler
        },
        open: () => {
          for (const [name, size] of REQUIRED) {
            const handler = handlers[name]
            if (!handler || handler.length < size) {
              throw new Error(`Please add the required number of parameters in callback: ${name}`)
            }
          }
          script(handlers)
        },
      }
    },
  }
  return seen
}

afterEach(() => {
  delete window.PhylloConnect
})

describe('linking a social account', () => {
  it('opens the chosen platform and links the connected account', async () => {
    const { service, calls } = fakeService()
    const run = createLinkSocialAccountUseCase(service, async () => 'acc-1')

    expect(await run({ registrationId: 3, platform: 'instagram', locale: 'ar' })).toEqual(ok(linked))
    expect(calls).toEqual([['session', 3, 'instagram'], ['link', 3, 'acc-1']])
  })

  it('links nothing when the window is closed', async () => {
    const { service, calls } = fakeService()
    const run = createLinkSocialAccountUseCase(service, async () => null)

    expect(await run({ registrationId: 3, platform: 'tiktok', locale: 'ar' })).toEqual(ok(null))
    expect(calls).toHaveLength(1)
  })

  it('stops when the server cannot start linking', async () => {
    const failure = err(serverFailure({ code: 'phyllo_not_configured' }))
    const { service, calls } = fakeService(failure)
    let opened = false
    const run = createLinkSocialAccountUseCase(service, async () => {
      opened = true
      return 'acc-1'
    })

    expect(await run({ registrationId: 3, platform: 'youtube', locale: 'ar' })).toEqual(failure)
    expect(opened).toBe(false)
    expect(calls).toHaveLength(1)
  })

  it('reads the linked flag and the audience of each account', () => {
    const account = socialAccountSchema.parse({
      id: 1,
      platform: 'youtube',
      linked: true,
      audience: {
        countries: [{ country: 'DZ', percent: 80 }],
        cities: [{ name: 'Algiers', percent: 35.5 }],
        gender: [{ key: 'female', percent: 60 }],
        ages: [{ key: '18-24', percent: 70 }],
      },
    })
    const manual = socialAccountSchema.parse({ id: 2, platform: 'snapchat' })

    expect(account.linked).toBe(true)
    expect(account.audience?.countries).toEqual([{ country: 'DZ', percent: 80 }])
    expect(account.audience?.ages).toEqual([{ key: '18-24', percent: 70 }])
    expect(manual.linked).toBe(false)
    expect(manual.audience).toBeNull()
  })
})

describe('Phyllo Connect window', () => {
  it('passes the callbacks the SDK checks and returns the connected account', async () => {
    const seen = installFakeSdk((handlers) => {
      handlers.accountConnected!('acc-9', 'wp-ig', 'user-1')
      handlers.exit!('DONE_CLICKED', 'user-1')
    })

    await expect(openPhylloConnect(session, 'fr')).resolves.toBe('acc-9')
    expect(seen.config).toMatchObject({ workPlatformId: 'wp-ig', singleAccount: true, environment: 'staging', language: 'fr' })
  })

  it('returns nothing when the user leaves without linking', async () => {
    installFakeSdk((handlers) => {
      handlers.exit!('BACK_PRESSED', 'user-1')
    })

    await expect(openPhylloConnect({ ...session, workPlatformId: null }, 'ar')).resolves.toBeNull()
  })
})
