export type NoticeRequest = {
  readonly icon: string
  readonly color: string
  readonly title: string
  readonly body: string
  readonly close: string
}

export const useNotice = () => {
  const notice = useState<NoticeRequest | null>('x10-notice', () => null)

  const show = (request: NoticeRequest) => {
    notice.value = request
  }

  const close = () => {
    notice.value = null
  }

  return { notice, show, close }
}
