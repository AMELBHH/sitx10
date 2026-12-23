const SDK_URL = 'https://cdn.getphyllo.com/connect/v2/phyllo-connect.js'
const SDK_LANGUAGES: readonly string[] = ['en', 'fr']

export type PhylloSession = {
  readonly userId: string
  readonly token: string
  readonly environment: string
  readonly workPlatformId: string | null
}

type PhylloConfig = {
  readonly clientDisplayName: string
  readonly environment: string
  readonly userId: string
  readonly token: string
  readonly singleAccount: boolean
  readonly language: string
  readonly workPlatformId?: string
}

type PhylloInstance = {
  readonly on: (event: string, handler: (...args: string[]) => void) => void
  readonly open: () => void
}

declare global {
  interface Window {
    PhylloConnect?: { readonly initialize: (config: PhylloConfig) => PhylloInstance }
  }
}

let loading: Promise<void> | null = null

const loadSdk = () => {
  if (window.PhylloConnect) {
    return Promise.resolve()
  }
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SDK_URL
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      loading = null
      script.remove()
      reject(new Error('phyllo_sdk_unavailable'))
    }
    document.head.append(script)
  })
  return loading
}

export const openPhylloConnect = async (session: PhylloSession, locale: string): Promise<string | null> => {
  await loadSdk()
  const sdk = window.PhylloConnect
  if (!sdk) {
    throw new Error('phyllo_sdk_unavailable')
  }
  return new Promise<string | null>((resolve) => {
    let connected: string | null = null
    const connect = sdk.initialize({
      clientDisplayName: 'pubDZ',
      environment: session.environment,
      userId: session.userId,
      token: session.token,
      singleAccount: true,
      language: SDK_LANGUAGES.includes(locale) ? locale : 'en',
      ...(session.workPlatformId === null ? {} : { workPlatformId: session.workPlatformId }),
    })
    connect.on('accountConnected', (accountId, _workPlatformId, _userId) => {
      connected = accountId
    })
    connect.on('accountDisconnected', (_accountId, _workPlatformId, _userId) => {})
    connect.on('connectionFailure', (_reason, _workPlatformId, _userId) => {})
    connect.on('tokenExpired', (_userId) => resolve(connected))
    connect.on('exit', (_reason, _userId) => resolve(connected))
    connect.open()
  })
}
