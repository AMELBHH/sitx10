import { serverFailure } from '~/core/errors/failures'
import type { SocialPlatform } from '~/core/registration/registration.types'
import type { PhylloSession } from '~/core/social/phyllo-connect'
import { err, ok } from '~/core/utils/result'
import type { Result } from '~/core/utils/result'
import type { RegistrationService } from '~/features/influencer-registration/services/registration.service'
import type { SocialAccount } from '~/features/influencer-registration/types/registration.types'

export type ConnectWindow = (session: PhylloSession, locale: string) => Promise<string | null>

export const createLinkSocialAccountUseCase =
  (service: RegistrationService, connect: ConnectWindow) =>
    async (input: { registrationId: number; platform: SocialPlatform; locale: string }): Promise<Result<SocialAccount | null>> => {
      const session = await service.createConnectSession(input.registrationId, input.platform)
      if (!session.ok) {
        return session
      }
      let accountId: string | null
      try {
        accountId = await connect(session.value, input.locale)
      }
      catch {
        return err(serverFailure({ code: 'link_window_unavailable' }))
      }
      return accountId === null ? ok(null) : service.linkSocialAccount(input.registrationId, accountId)
    }
