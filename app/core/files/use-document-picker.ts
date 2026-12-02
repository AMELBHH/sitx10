type Resolver = (file: File | null) => void

export const useDocumentPicker = () => {
  const open = useState('x10-document-picker-open', () => false)
  const resolver = useState<Resolver | null>('x10-document-picker-resolver', () => null)

  const pick = () =>
    new Promise<File | null>((resolve) => {
      resolver.value?.(null)
      resolver.value = resolve
      open.value = true
    })

  const finish = (file: File | null) => {
    const resolve = resolver.value
    resolver.value = null
    open.value = false
    resolve?.(file)
  }

  return { open, pick, finish }
}
