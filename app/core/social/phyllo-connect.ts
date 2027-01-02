const SDK_URL = 'https://cdn.getphyllo.com/connect/v2/phyllo-connect.js'
const SDK_LANGUAGES: readonly string[] = ['en', 'fr']
const APP_NAME = 'X10'
const HISTORY_MARK = 'x10Connect'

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
  readonly exit: () => void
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

const holdBackButton = (onBack: () => void) => {
  window.history.pushState({ ...(window.history.state ?? {}), [HISTORY_MARK]: true }, '')
  const back = () => {
    window.removeEventListener('popstate', back)
    onBack()
  }
  window.addEventListener('popstate', back)
  return () => {
    window.removeEventListener('popstate', back)
    if (window.history.state?.[HISTORY_MARK] === true) {
      window.history.back()
    }
  }
}

export const openPhylloConnect = async (session: PhylloSession, locale: string): Promise<string | null> => {
  await loadSdk()
  const sdk = window.PhylloConnect
  if (!sdk) {
    throw new Error('phyllo_sdk_unavailable')
  }
  return new Promise<string | null>((resolve) => {
    let connected: string | null = null
    let finished = false
    const connect = sdk.initialize({
      clientDisplayName: APP_NAME,
      environment: session.environment,
      userId: session.userId,
      token: session.token,
      singleAccount: true,
      language: SDK_LANGUAGES.includes(locale) ? locale : 'en',
      ...(session.workPlatformId === null ? {} : { workPlatformId: session.workPlatformId }),
    })
    const finish = () => {
      if (finished) {
        return
      }
      finished = true
      release()
      resolve(connected)
    }
    const release = holdBackButton(() => {
      connect.exit()
      finish()
    })
    connect.on('accountConnected', (accountId, _workPlatformId, _userId) => {
      connected = accountId
    })
    connect.on('accountDisconnected', (_accountId, _workPlatformId, _userId) => {})
    connect.on('connectionFailure', (_reason, _workPlatformId, _userId) => {})
    connect.on('tokenExpired', (_userId) => finish())
    connect.on('exit', (_reason, _userId) => finish())
    try {
      connect.open()
    }
    catch (error) {
      finished = true
      release()
      throw error
    }
  })
}
