export type ConfirmRequest = {
  readonly title: string
  readonly body: string
  readonly cancel: string
  readonly confirm: string
}

type Pending = ConfirmRequest & { readonly resolve: (accepted: boolean) => void }

export const useConfirm = () => {
  const pending = useState<Pending | null>('x10-confirm', () => null)

  const ask = (request: ConfirmRequest) =>
    new Promise<boolean>((resolve) => {
      pending.value?.resolve(false)
      pending.value = { ...request, resolve }
    })

  const answer = (accepted: boolean) => {
    const current = pending.value
    pending.value = null
    current?.resolve(accepted)
  }

  return { pending, ask, answer }
}
