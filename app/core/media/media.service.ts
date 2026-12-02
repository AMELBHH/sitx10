import type { ApiClient } from '~/core/api/api-client'
import { guard } from '~/core/utils/result'

export const createMediaService = (api: ApiClient) => ({
  load: (url: string) => guard(() => api.download(url)),
})
